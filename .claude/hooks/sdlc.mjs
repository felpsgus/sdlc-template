#!/usr/bin/env node
// SDLC helper, no dependencies, works on Windows/macOS/Linux.
//   node .claude/hooks/sdlc.mjs board       print specs, inbox, open postmortem actions and the next step
//   node .claude/hooks/sdlc.mjs lint        validate every doc under specs/ and AC test traceability (CI runs this)
//   node .claude/hooks/sdlc.mjs lint-hook   PostToolUse entry: validate the file just edited
//   node .claude/hooks/sdlc.mjs guard       PreToolUse entry (Bash|PowerShell): block the human's irreversible actions
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

export const STATUSES = {
  spec: ['draft', 'approved', 'in-progress', 'done', 'released', 'superseded'],
  issue: ['needs-triage', 'needs-info', 'ready-for-agent', 'ready-for-human', 'in-progress', 'blocked', 'done', 'wontfix'],
  postmortem: ['draft', 'final'],
};

// Specs whose ACs must each have a test citing "<slug>/AC-N".
const TRACED = ['done', 'released'];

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

const section = (text, heading) => text.split(/^## /m).find((s) => s.startsWith(heading)) ?? '';

// Which kind of doc lives at this path (relative to the project root), or null if none we check.
export function kindOf(rel) {
  const p = rel.split(/[\\/]/);
  if (p[0] !== 'specs' || p[1] === '_templates' || !p.at(-1).endsWith('.md')) return null;
  if (p[1] === 'postmortems' && p.length === 3) return 'postmortem';
  if (p[1] === 'inbox' && p.length === 3) return 'issue';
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
  if (kind === 'spec' && !acIds(text).length) errors.push('spec needs "## Acceptance Criteria" with at least one AC-N');
  if (kind === 'postmortem' && !fm.spec) errors.push('frontmatter: missing "spec" (spec slug, or "none" for incidents)');
  if (kind === 'postmortem' && fm.kind === 'incident' && fm.status === 'final' && !actionRows(text).some((r) => /\bcheck\b/.test(r[1] ?? ''))) {
    errors.push('a final incident postmortem needs at least one action of type "check" (a test or hook that stops it coming back)');
  }
  return errors;
}

// Commands only the human runs. Matched against the whole shell command, so `cd x && git push origin main` is caught;
// a quoted mention (`echo "git push origin main"`) is a false positive, which is the safe side for a guard.
// /setup-stack appends the stack's own (database migrations against shared environments, deploys).
export const DENY = [
  { re: /\bgit(\.exe)?\b[^;&|\n]*\bpush\b[^;&|\n]*(\s--force(-with-lease)?\b|\s-f\b)/, why: 'force push rewrites shared history' },
  { re: /\bgit(\.exe)?\b[^;&|\n]*\bpush\b[^;&|\n]*[\s:/](main|master)\b/, why: 'pushing to main is the human\'s call (open a PR with /pr)' },
  { re: /\bgh(\.exe)?\s+pr\s+merge\b/, why: 'merging is the human\'s call' },
];

// Why a shell command is blocked, or null. `branch` is the current git branch, for a bare `git push` on main.
export function blocked(command, branch = '') {
  const hit = DENY.find((d) => d.re.test(command));
  if (hit) return hit.why;
  // `git push` or `git push origin` (no explicit ref) pushes the current branch.
  const push = command.match(/\bgit(?:\.exe)?\b[^;&|\n]*\bpush\b([^;&|\n]*)/);
  const bare = push && push[1].split(/\s+/).filter((a) => a && !a.startsWith('-')).length < 2;
  if (bare && ['main', 'master'].includes(branch)) return 'a bare `git push` on main pushes to main, which is the human\'s call';
  return null;
}

export const acIds = (specText) => [...new Set(section(specText, 'Acceptance Criteria').match(/\bAC-\d+\b/g) ?? [])];

// Rows of a postmortem's Actions table as [action, type, status], skipping header, separator and "none".
const actionRows = (pmText) =>
  section(pmText, 'Actions')
    .split(/\r?\n/)
    .filter((l) => l.trim().startsWith('|'))
    .slice(2)
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
    .filter(([action]) => action && action !== 'none');

export const openActions = (pmText) =>
  actionRows(pmText).filter(([, , status]) => !['done', 'dropped'].includes(status)).map(([action]) => action);

const SKIP_DIRS = new Set(['.git', 'node_modules', 'specs', '.scratch', '.claude', 'dist', 'build', 'bin', 'obj', 'out',
  'coverage', 'target', 'vendor', '.angular', '.next', '.venv', 'graphify-out']);
const BINARY = /\.(png|jpe?g|gif|webp|ico|svg|pdf|zip|gz|woff2?|ttf|eot|mp4|mp3|exe|dll|so|lock)$/i;

// All project text outside specs/ and build output, where tests citing ACs live.
// ponytail: reads the whole tree on every board/lint; index by file mtime if it gets slow on big repos.
export function sourceText(root) {
  const chunks = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(p); continue; }
      if (BINARY.test(e.name) || statSync(p).size > 512 * 1024) continue;
      chunks.push(readFileSync(p, 'utf8'));
    }
  };
  walk(root);
  return chunks.join('\n');
}

export const untested = (slug, specText, src) =>
  acIds(specText).filter((id) => !new RegExp(`(^|[^\\w-])${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/${id}\\b`).test(src));

const read = (f) => readFileSync(f, 'utf8');
const mdIn = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')) : []);
const specSlugs = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((d) => d !== '_templates' && existsSync(join(dir, d, 'spec.md'))) : [];

export function board(root) {
  const dir = join(root, 'specs');
  const pms = mdIn(join(dir, 'postmortems')).map((f) => {
    const text = read(join(dir, 'postmortems', f));
    return { f, fm: frontmatter(text) ?? {}, actions: openActions(text) };
  });
  const slugs = specSlugs(dir);
  const src = slugs.length ? sourceText(root) : '';

  const out = ['## SDLC board'];
  const claude = join(root, 'CLAUDE.md');
  if (existsSync(claude) && /^- Stack:[ \t]*$/m.test(read(claude))) out.push('Stack not chosen -> run /setup-stack');
  if (!slugs.length) out.push('No specs yet. Start with /grill-with-docs, then /to-spec. Product vision and backlog: docs/product.md.');

  for (const slug of slugs) {
    const text = read(join(dir, slug, 'spec.md'));
    const status = (frontmatter(text) ?? {}).status ?? '?';
    const issues = mdIn(join(dir, slug, 'issues')).map((f) => (frontmatter(read(join(dir, slug, 'issues', f))) ?? {}).status);
    const n = (s) => issues.filter((x) => x === s).length;
    const closed = n('done') + n('wontfix');
    const extra = ['in-progress', 'blocked', 'needs-info'].filter(n).map((s) => `${n(s)} ${s}`);
    const missing = ['in-progress', ...TRACED].includes(status) ? untested(slug, text, src) : [];
    const hasPm = pms.some((p) => p.fm.spec === slug);
    if (missing.length) extra.push(`no test cites ${missing.map((id) => `${slug}/${id}`).join(', ')}`);

    let next = '';
    if (status === 'draft') next = 'run /review-spec, then human approval';
    if (status === 'approved') next = issues.length ? 'run /implement-spec' : 'run /to-tickets';
    if (status === 'in-progress' && issues.length && closed === issues.length) next = 'all issues closed: /ui-evidence if UI, review, mark done';
    if (status === 'done') next = missing.length ? 'add the missing AC tests' : hasPm ? 'release: /pr, merge, CHANGELOG, set released' : 'run /postmortem';
    if (status === 'released' && !hasPm) next = 'run /postmortem';

    out.push(`- ${slug} [${status}] issues ${closed}/${issues.length} closed${extra.length ? ` (${extra.join('; ')})` : ''}${next ? ` -> ${next}` : ''}`);
  }

  const inbox = mdIn(join(dir, 'inbox')).map((f) => (frontmatter(read(join(dir, 'inbox', f))) ?? {}).status);
  const untriaged = inbox.filter((s) => s === 'needs-triage' || !s).length;
  if (untriaged) out.push(`Inbox: ${untriaged} item(s) need triage -> run /triage`);

  const drafts = pms.filter((p) => p.fm.status === 'draft').map((p) => p.f);
  if (drafts.length) out.push(`Postmortems in draft: ${drafts.join(', ')}`);
  const actions = pms.flatMap((p) => p.actions.map((a) => `  - ${p.f}: ${a}`));
  if (actions.length) out.push('Open postmortem actions:', ...actions);
  return out.join('\n');
}

export function lintAll(root) {
  const dir = join(root, 'specs');
  if (!existsSync(dir)) return [];
  const errors = readdirSync(dir, { recursive: true })
    .map((f) => join('specs', f))
    .flatMap((rel) => {
      const kind = kindOf(rel);
      return kind ? lint(kind, read(join(root, rel))).map((e) => `${rel}: ${e}`) : [];
    });

  const traced = specSlugs(dir)
    .map((slug) => ({ slug, text: read(join(dir, slug, 'spec.md')) }))
    .filter(({ text }) => TRACED.includes((frontmatter(text) ?? {}).status));
  const src = traced.length ? sourceText(root) : '';
  for (const { slug, text } of traced) {
    for (const id of untested(slug, text, src)) errors.push(`specs/${slug}/spec.md: no test cites "${slug}/${id}"`);
  }
  return errors;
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

  if (cmd === 'guard') {
    // Fail closed: if anything here throws, the command is blocked, not allowed.
    try {
      const command = JSON.parse(read(0) || '{}').tool_input?.command ?? '';
      let branch = '';
      if (/\bpush\b/.test(command)) {
        try { branch = execSync('git branch --show-current', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { /* not a repo */ }
      }
      const why = blocked(command, branch);
      if (why) {
        console.error(`Blocked by .claude/hooks/sdlc.mjs guard: ${why}. Ask the human to run it.`);
        process.exitCode = 2;
      }
    } catch (e) {
      console.error(`Guard failed, blocking to be safe: ${e.message}`);
      process.exitCode = 2;
    }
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
