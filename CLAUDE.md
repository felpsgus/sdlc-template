# CLAUDE.md

Spec-driven and test-driven. Specs, tickets and postmortems live in `specs/`; the lifecycle, statuses and who may change them are in `docs/workflow.md`. Read it before touching a `status:` field.

## Flow

| Step | Command | Result |
|---|---|---|
| Sharpen the idea | `/grill-with-docs` | `GLOSSARY.md`, `docs/adr/` |
| Write the contract | `/to-spec` | `specs/<slug>/spec.md`, `draft` |
| Review and approve | `/review-spec` (product, architect, design in parallel), then the human approves | spec `approved` |
| Slice it | `/to-tickets` | `specs/<slug>/issues/NN-*.md` |
| Build | `/implement-spec` (or `/implement` for one ticket) | integration branch, spec `in-progress` |
| Prove the UI | `/ui-evidence` (specs with a user interface) | `specs/<slug>/evidence/` |
| Review | `/code-review` and `/ponytail-review` | fixes, spec `done` |
| Learn | `/postmortem`, then `/retro` if the agents' setup should change | `specs/postmortems/` |
| Where are we? | `/board` | statuses and next steps |

Bugs, refactors and trivial changes skip the spec: see "When to skip the spec" in `docs/workflow.md`.

## Rules

- Never implement a spec that is not `approved`. Only the human approves.
- Only the main session changes `status:` fields. Subagents report; you update.
- Every AC has a test that cites its id. Behaviour no AC covers is a spec gap: raise it, do not decide it silently.
- "Not run" is not "passing". Report the real command and result.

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

<!-- Fill in when the stack is chosen (record the choice with an ADR). -->

- Stack:
- Test: `<command>`
- Single test file: `<command>`
- Type check / lint: `<command>`
- Run the app: `<command>` (used by `/ui-evidence` and `/prototype`)
- Design system: `docs/design/system.md`
- Template checks: `node --test .claude/hooks/sdlc.test.mjs` and `node .claude/hooks/sdlc.mjs lint`
