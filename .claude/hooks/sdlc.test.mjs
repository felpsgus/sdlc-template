// Run: node --test .claude/hooks/sdlc.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { board, kindOf, lint, lintAll } from './sdlc.mjs';

const spec = (status, acs = '- **AC-1.** works') =>
  `---\ntitle: T\nstatus: ${status}\n---\n## Acceptance Criteria\n${acs}\n## Out of Scope\nAC-9 here does not count\n`;

test('kindOf maps paths to doc kinds', () => {
  assert.equal(kindOf('specs/login/spec.md'), 'spec');
  assert.equal(kindOf('specs\\login\\issues\\01-form.md'), 'issue');
  assert.equal(kindOf('specs/postmortems/2026-01-01-login.md'), 'postmortem');
  assert.equal(kindOf('specs/_templates/spec.md'), null);
  assert.equal(kindOf('src/app.ts'), null);
});

test('lint catches bad status and missing ACs', () => {
  assert.deepEqual(lint('spec', spec('approved')), []);
  assert.match(lint('spec', spec('aproved'))[0], /not one of/);
  assert.match(lint('spec', spec('draft', 'none yet'))[0], /Acceptance Criteria/);
  assert.match(lint('issue', 'no frontmatter')[0], /missing frontmatter/);
  assert.match(lint('postmortem', '---\ntitle: T\nstatus: draft\n---\n')[0], /missing "spec"/);
});

test('board gives the next step per status', () => {
  const root = mkdtempSync(join(tmpdir(), 'sdlc-'));
  const put = (rel, text) => {
    mkdirSync(join(root, rel, '..'), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  put('specs/_templates/spec.md', spec('<placeholder>'));
  put('specs/a/spec.md', spec('draft'));
  put('specs/b/spec.md', spec('approved'));
  put('specs/c/spec.md', spec('in-progress'));
  put('specs/c/issues/01-x.md', '---\ntitle: x\nstatus: done\n---\n');
  put('specs/c/issues/02-y.md', '---\ntitle: y\nstatus: wontfix\n---\n');
  put('specs/d/spec.md', spec('done'));
  put('specs/e/spec.md', spec('done'));
  put('specs/postmortems/2026-01-01-e.md', '---\ntitle: e\nspec: e\nstatus: draft\n---\n');

  const out = board(root);
  assert.match(out, /- a \[draft\] .* run \/review-spec/);
  assert.match(out, /- b \[approved\] .* run \/to-tickets/);
  assert.match(out, /- c \[in-progress\] issues 2\/2 closed -> all issues closed/);
  assert.match(out, /- d \[done\] .* needs \/postmortem/);
  assert.match(out, /- e \[done\] issues 0\/0 closed$/m);
  assert.match(out, /Postmortems in draft: 2026-01-01-e.md/);
  assert.doesNotMatch(out, /_templates/);
  assert.deepEqual(lintAll(root), []);
});
