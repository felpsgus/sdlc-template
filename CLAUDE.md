# CLAUDE.md

Spec-driven and test-driven. Specs, tickets and postmortems live in `specs/`; the lifecycle, statuses and who may change them are in `docs/workflow.md`. Read it before touching a `status:` field.

## Flow

| Step | Command | Result |
|---|---|---|
| Bootstrap (once) | vision in `docs/product.md`, then `/setup-stack` | stack ADRs, `## Project` below, CI, formatter hook, walking-skeleton spec |
| Take in requests and bugs | `/triage` | `specs/inbox/` → backlog in `docs/product.md` |
| Sharpen the idea | `/grill-with-docs` | `GLOSSARY.md`, `docs/adr/` |
| Write the contract | `/to-spec` | `specs/<slug>/spec.md`, `draft` |
| Review and approve | `/review-spec` (product, architect, design in parallel), then the human approves | spec `approved` |
| Slice it | `/to-tickets` | `specs/<slug>/issues/NN-*.md` |
| Build | `/implement-spec` (or `/implement` for one ticket) | integration branch, spec `in-progress` |
| Prove the UI | `/ui-evidence` (specs with a user interface) | `specs/<slug>/evidence/` |
| Review | `/code-review`, `/security-review` and `/ponytail-review` | fixes, spec `done` |
| Learn | `/postmortem`, then `/retro` if the agents' setup should change | `specs/postmortems/` |
| Release | `/pr`, CI green, the human merges, `CHANGELOG.md` | spec `released` |
| Where are we? | `/board` | statuses and next steps |

Bugs, refactors and trivial changes skip the spec: see "When to skip the spec" in `docs/workflow.md`.

## Rules

- Never implement a spec that is not `approved`. Only the human approves.
- Only the main session changes `status:` fields. Subagents report; you update.
- Every AC has a test that cites `<slug>/AC-N`; the lint (and CI) fails a done spec otherwise. Behaviour no AC covers is a spec gap: raise it, do not decide it silently.
- Never merge to `main` or deploy on your own. `done` is not "released".
- "Not run" is not "passing". Report the real command and result. A subagent's report is a claim: rerun the tests yourself before closing a ticket.
- Commit the spec, tickets and status changes on the integration branch before launching implementers: their worktrees only see what is committed.

## Subagents

Spec reviewers (read-only): `product`, `architect`, `design`. Builders: when a skill asks for an exploration subagent use `explorer`, for an implementer subagent use `implementer` (own worktree), for a merger subagent use `merger`. Brief them with paths, not pasted content. Who runs when: `docs/workflow.md`.

## Agent skills

### Issue tracker

Local markdown under `specs/`, status in frontmatter. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles are ticket `status:` values. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the root. See `docs/agents/domain.md`.

## Project

<!-- Filled by /setup-stack. While "Stack:" is empty, the board says "stack not chosen". -->

- Product vision and backlog: `docs/product.md`
- Stack:
- Test: `<command>`
- Single test file: `<command>`
- Type check / lint: `<command>`
- Run the app: `<command>` (used by `/ui-evidence` and `/prototype`)
- Design system: `docs/design/system.md`
- Template checks (also in CI): `node --test .claude/hooks/sdlc.test.mjs` and `node .claude/hooks/sdlc.mjs lint`. Add the product checks to `.github/workflows/ci.yml` too.
