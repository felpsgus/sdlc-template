#!/usr/bin/env node
// SDLC helper, no dependencies, works on Windows/macOS/Linux.
//   node .claude/hooks/sdlc.mjs board       print every spec, its status and the next step
//   node .claude/hooks/sdlc.mjs lint        validate every doc under specs/
//   node .claude/hooks/sdlc.mjs lint-hook   PostToolUse entry: validate the file just edited
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

export const STATUSES = {
  spec: ['draft', 'approved', 'in-progress', 'done', 'superseded'],
  issue: ['needs-triage', 'needs-info', 'ready-for-agent', 'ready-for-human', 'in-progress', 'blocked', 'done', 'wontfix'],
  postmortem: ['draft', 'final'],
};

// Flat `key: value` frontmatter only, which is all the templates use.
export function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].trim();
  }
  return fm;
}

// Which kind of doc lives at this path (relative to the project root), or null if none we check.
export function kindOf(rel) {
  const p = rel.split(/[\\/]/);
  if (p[0] !== 'specs' || p[1] === '_templates' || !p.at(-1).endsWith('.md')) return null;
  if (p[1] === 'postmortems' && p.length === 3) return 'postmortem';
  if (p.length === 3 && p[2] === 'spec.md') return 'spec';
  if (p.length === 4 && p[2] === 'issues') return 'issue';
  return null;
}

export function lint(kind, text) {
  const fm = frontmatter(text);
  if (!fm) return ['missing frontmatter (copy it from specs/_templates/)'];
  const errors = [];
  for (const key of ['title', 'status']) if (!fm[key]) errors.push(`frontmatter: missing "${key}"`);
  if (fm.status && !STATUSES[kind].includes(fm.status)) {
    errors.push(`status "${fm.status}" is not one of: ${STATUSES[kind].join(', ')}`);
  }
  if (kind === 'spec') {
    const acs = text.split(/^## /m).find((s) => s.startsWith('Acceptance Criteria'));
    if (!acs || !/\bAC-\d+/.test(acs)) errors.push('spec needs "## Acceptance Criteria" with at least one AC-N');
  }
  if (kind === 'postmortem' && !fm.spec) errors.push('frontmatter: missing "spec" (spec slug, or "none" for incidents)');
  return errors;
}

const read = (f) => readFileSync(f, 'utf8');
const mdIn = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')) : []);

export function board(root) {
  const dir = join(root, 'specs');
  const pms = mdIn(join(dir, 'postmortems')).map((f) => ({ f, fm: frontmatter(read(join(dir, 'postmortems', f))) ?? {} }));
  const slugs = existsSync(dir)
    ? readdirSync(dir).filter((d) => d !== '_templates' && existsSync(join(dir, d, 'spec.md')))
    : [];

  const out = ['## SDLC board'];
  if (!slugs.length) out.push('No specs yet. Start with /grill-with-docs, then /to-spec.');

  for (const slug of slugs) {
    const status = (frontmatter(read(join(dir, slug, 'spec.md'))) ?? {}).status ?? '?';
    const issues = mdIn(join(dir, slug, 'issues')).map((f) => (frontmatter(read(join(dir, slug, 'issues', f))) ?? {}).status);
    const n = (s) => issues.filter((x) => x === s).length;
    const closed = n('done') + n('wontfix');
    const extra = ['in-progress', 'blocked', 'needs-info'].filter(n).map((s) => `${n(s)} ${s}`);

    let next = '';
    if (status === 'draft') next = 'run /review-spec, then human approval';
    if (status === 'approved') next = issues.length ? 'run /implement-spec' : 'run /to-tickets';
    if (status === 'in-progress' && issues.length && closed === issues.length) next = 'all issues closed: review, mark done, /postmortem';
    if (status === 'done' && !pms.some((p) => p.fm.spec === slug)) next = 'needs /postmortem';

    out.push(`- ${slug} [${status}] issues ${closed}/${issues.length} closed${extra.length ? ` (${extra.join(', ')})` : ''}${next ? ` -> ${next}` : ''}`);
  }

  const drafts = pms.filter((p) => p.fm.status === 'draft').map((p) => p.f);
  if (drafts.length) out.push(`Postmortems in draft: ${drafts.join(', ')}`);
  return out.join('\n');
}

export function lintAll(root) {
  const dir = join(root, 'specs');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .map((f) => join('specs', f))
    .flatMap((rel) => {
      const kind = kindOf(rel);
      return kind ? lint(kind, read(join(root, rel))).map((e) => `${rel}: ${e}`) : [];
    });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const cmd = process.argv[2];

  if (cmd === 'board') console.log(board(root));

  if (cmd === 'lint') {
    const errors = lintAll(root);
    console.log(errors.length ? errors.join('\n') : 'specs: ok');
    process.exitCode = errors.length ? 1 : 0;
  }

  if (cmd === 'lint-hook') {
    const input = JSON.parse(read(0) || '{}');
    const file = input.tool_input?.file_path;
    // Cut at the last "specs" segment: robust to Windows vs Git Bash root paths.
    const parts = file ? relative(root, file).split(/[\\/]/) : [];
    const rel = parts.slice(Math.max(0, parts.lastIndexOf('specs'))).join('/');
    const kind = kindOf(rel);
    const errors = kind && existsSync(file) ? lint(kind, read(file)) : [];
    if (errors.length) {
      console.error(`${rel} breaks the spec conventions (docs/workflow.md):\n- ${errors.join('\n- ')}`);
      process.exitCode = 2; // exit 2 feeds stderr back to Claude so it fixes the file
    }
  }
}
