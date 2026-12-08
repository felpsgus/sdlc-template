// Run: node --test .claude/hooks/sdlc.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { blocked, board, kindOf, lint, lintAll, openActions, untested } from './sdlc.mjs';

const spec = (status, acs = '- **AC-1.** works') =>
  `---\ntitle: T\nstatus: ${status}\n---\n## Acceptance Criteria\n${acs}\n## Out of Scope\nAC-9 here does not count\n`;

const project = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'sdlc-'));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(root, rel, '..'), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return root;
};

test('kindOf maps paths to doc kinds', () => {
  assert.equal(kindOf('specs/login/spec.md'), 'spec');
  assert.equal(kindOf('specs\\login\\issues\\01-form.md'), 'issue');
  assert.equal(kindOf('specs/inbox/03-export.md'), 'issue');
  assert.equal(kindOf('specs/postmortems/2026-01-01-login.md'), 'postmortem');
  assert.equal(kindOf('specs/_templates/spec.md'), null);
  assert.equal(kindOf('src/app.ts'), null);
});

test('lint catches bad status and missing ACs', () => {
  assert.deepEqual(lint('spec', spec('released')), []);
  assert.match(lint('spec', spec('aproved'))[0], /not one of/);
  assert.match(lint('spec', spec('draft', 'none yet'))[0], /Acceptance Criteria/);
  assert.match(lint('issue', 'no frontmatter')[0], /missing frontmatter/);
  assert.match(lint('postmortem', '---\ntitle: T\nstatus: draft\n---\n')[0], /missing "spec"/);
});

test('untested matches "<slug>/AC-N" exactly', () => {
  const s = spec('done', '- **AC-1.** a\n- **AC-2.** b\n- **AC-12.** c');
  assert.deepEqual(untested('login', s, 'it("login/AC-1 works")\n// login/AC-12'), ['AC-2']);
  assert.deepEqual(untested('login', s, 'other-login/AC-1 signup/AC-2 login/AC-123'), ['AC-1', 'AC-2', 'AC-12']);
});

test('openActions skips header, none, done and dropped rows', () => {
  const pm = '## Actions\n\n| Action | Type | Status |\n|---|---|---|\n| Add NFR section | spec | open |\n| Old idea | check | dropped |\n| Lint rule | check | done |\n| none | | |\n\n## Evidence\n| x | y | open |\n';
  assert.deepEqual(openActions(pm), ['Add NFR section']);
});

test('board gives the next step per status', () => {
  const root = project({
    'specs/_templates/spec.md': spec('<placeholder>'),
    'specs/a/spec.md': spec('draft'),
    'specs/b/spec.md': spec('approved'),
    'specs/c/spec.md': spec('in-progress'),
    'specs/c/issues/01-x.md': '---\ntitle: x\nstatus: done\n---\n',
    'specs/c/issues/02-y.md': '---\ntitle: y\nstatus: wontfix\n---\n',
    'specs/d/spec.md': spec('done'),
    'specs/e/spec.md': spec('done'),
    'specs/f/spec.md': spec('released'),
    'specs/inbox/01-bug.md': '---\ntitle: bug\nstatus: needs-triage\n---\n',
    'specs/postmortems/2026-01-01-e.md': '---\ntitle: e\nspec: e\nstatus: draft\n---\n## Actions\n| Action | Type | Status |\n|---|---|---|\n| Add lint rule | check | open |\n',
    'specs/postmortems/2026-01-02-f.md': '---\ntitle: f\nspec: f\nstatus: final\n---\n',
    'src/tests.ts': '// c/AC-1 d/AC-1 e/AC-1 f/AC-1',
  });

  const out = board(root);
  assert.match(out, /- a \[draft\] .* run \/review-spec/);
  assert.match(out, /- b \[approved\] .* run \/to-tickets/);
  assert.match(out, /- c \[in-progress\] issues 2\/2 closed -> all issues closed/);
  assert.match(out, /- d \[done\] .* run \/postmortem/);
  assert.match(out, /- e \[done\] .* release: \/pr/);
  assert.match(out, /- f \[released\] issues 0\/0 closed$/m);
  assert.match(out, /Inbox: 1 item\(s\) need triage/);
  assert.match(out, /Postmortems in draft: 2026-01-01-e.md/);
  assert.match(out, /2026-01-01-e.md: Add lint rule/);
  assert.doesNotMatch(out, /_templates/);
  assert.deepEqual(lintAll(root), []);
});

test('guard blocks the human-only actions and lets the rest through', () => {
  for (const cmd of [
    'git push origin main',
    'cd app && git push origin HEAD:main',
    'git.exe push -u origin master',
    'git push --force origin feature/x',
    'git push -f',
    'git push --force-with-lease origin x',
    'gh pr merge 12 --squash',
    'echo "git push origin main"', // accepted false positive
  ]) assert.ok(blocked(cmd, 'feature/x'), `should block: ${cmd}`);

  for (const cmd of [
    'git status',
    'git push -u origin feature/login',
    'git push origin integration/login',
    'git merge --no-ff feature/01-form',
    'gh pr create --draft',
    'git log --oneline main..HEAD',
  ]) assert.equal(blocked(cmd, 'feature/x'), null, `should allow: ${cmd}`);

  assert.ok(blocked('git push', 'main'));
  assert.ok(blocked('git push -u origin', 'master'));
  assert.equal(blocked('git push', 'feature/x'), null);
});

test('a final incident postmortem must leave a check behind', () => {
  const pm = (status, type) =>
    `---\ntitle: t\nkind: incident\nspec: none\nstatus: ${status}\n---\n## Actions\n| Action | Type | Status |\n|---|---|---|\n| Regression test | ${type} | open |\n`;
  assert.match(lint('postmortem', pm('final', 'spec'))[0], /type "check"/);
  assert.deepEqual(lint('postmortem', pm('final', 'check')), []);
  assert.deepEqual(lint('postmortem', pm('draft', 'spec')), []);
});

test('board nudges /setup-stack only while the Stack line is empty', () => {
  assert.match(board(project({ 'CLAUDE.md': '## Project\n\n- Stack:\n- Test: x\n' })), /Stack not chosen/);
  assert.doesNotMatch(board(project({ 'CLAUDE.md': '- Stack: .NET 10 + Angular 21\n' })), /Stack not chosen/);
  assert.doesNotMatch(board(project({})), /Stack not chosen/);
});

test('done spec with an untested AC fails lint and blocks release on the board', () => {
  const root = project({
    'specs/login/spec.md': spec('done', '- **AC-1.** a\n- **AC-2.** b'),
    'specs/postmortems/2026-01-01-login.md': '---\ntitle: l\nspec: login\nstatus: final\n---\n',
    'src/login.test.ts': '// login/AC-1',
    'node_modules/x/index.js': '// login/AC-2 (ignored: dependency code)',
  });
  assert.deepEqual(lintAll(root), ['specs/login/spec.md: no test cites "login/AC-2"']);
  assert.match(board(root), /no test cites login\/AC-2.* -> add the missing AC tests/);
});
