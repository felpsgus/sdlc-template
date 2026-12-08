---
name: setup-stack
description: Choose the project's stack with the human and wire it into the template, recording each decision as an ADR, filling the Project section of CLAUDE.md, the CI, the post-edit formatter hook and Dependabot, and ending with a walking-skeleton spec. Use once per project, when the board says "stack not chosen", or when the user wants to pick or change the stack.
---

Run once, after `docs/product.md` has a vision (the product shapes the stack, not the other way round). The human decides; you propose with trade-offs.

## 1. Decide

Call the Skill tool with `grilling` and `domain-modeling`. One decision at a time, recommendation first, using what you know of the product and of the human's experience. For anything version-specific (current LTS, recommended test runner, a tool's setup), check the official docs with the `research` skill instead of answering from memory.

| Decision | Settle |
|---|---|
| Language and framework | Front end, back end, versions (LTS) |
| Tests | Unit/integration runner, how a test cites `<slug>/AC-N` in that runner (test name or comment), end-to-end and UI evidence tool (Playwright unless there is a reason) |
| Accessibility checks | Automated checker for UI (e.g. axe) and framework lint rules |
| Code quality | Formatter, linter, type checker, and their commands |
| Data | Database, migrations, seed and test data |
| Hosting and deploy | Where it runs, how it ships, environments, rollback |
| Secrets and config | Where secrets live per environment (never the repo) |
| Observability | Logs, errors, metrics: the minimum to know it broke |
| Dependencies | Package manager, update policy |

Each decision that is hard to reverse, surprising, and a real trade-off becomes an ADR in `docs/adr/` (the stack itself always does). The rest go as one line in the stack ADR.

## 2. Wire it in

Show the human the diff of each file before writing it.

1. **`CLAUDE.md` `## Project`**: fill every line with the real commands (`Stack:` included, which turns off the board's "stack not chosen" notice).
2. **`.github/workflows/ci.yml`**: replace the "Product checks" step with install, build, type check, lint and tests, on the same Linux and Windows matrix unless the stack rules one out. No deploy in CI checks.
3. **`.claude/settings.json`**: add a `PostToolUse` hook (matcher `Edit|Write`) that runs the formatter on the edited file only, cross-platform (a Node one-liner or the tool's own CLI, never Bash-only syntax). It must exit 0 when the file is not one it formats.
4. **`.github/dependabot.yml`**: add the stack's ecosystems (`npm`, `nuget`, `pip`...) next to `github-actions`, same weekly schedule.
5. **`.gitignore`**: the stack's build output and local files.
6. **`CODING_STANDARDS.md`**: turn mechanical rules into linter config instead; keep only judgment calls here.
7. **`docs/design/system.md`** (if the product has UI): record the component library choice in the Components section.

## 3. Walking skeleton

Write `specs/skeleton/spec.md` from the spec template (`/to-spec` with this conversation as input): the thinnest end-to-end path that runs, from UI or entry point to storage if there is one, with ACs such as "the app starts and serves its health route", "CI runs build, lint and tests on both systems", "one test cites `skeleton/AC-1`". Then follow the normal flow: `/review-spec`, approval, `/to-tickets`, `/implement-spec`. Use the framework's own generator (`dotnet new`, `ng new`, `npm create`...) inside the implementation, never a hand-written scaffold.

## 4. Close

Summarise the ADRs written, the files changed, and anything left as "decide later" with the trigger that will force it (first deploy, first real user data).
