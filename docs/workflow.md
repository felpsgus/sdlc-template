# Workflow

Spec first, test first, learn after. Each step is a skill; the main session orchestrates and owns every status change, subagents do the work and report.

```
request or idea ──▶ specs/inbox/ ──/triage──▶ docs/product.md backlog
                                            │
                         /grill-with-docs ──▶ /to-spec ──▶ spec: draft (+ design.md if UI)
                                            │
                         /review-spec ──▶ product · architect · design (parallel, read-only)
                                            │ human approves
                                            ▼
                         /to-tickets ──▶ spec: approved, issues: ready-for-agent
                                            │
                       /implement-spec ──▶ spec: in-progress
                         explorer ─▶ implementer (worktree, /tdd) ─▶ merger   (per ticket, in parallel along the frontier)
                                            │ all issues done
                                            ▼
                         /ui-evidence (if UI) ──▶ captures per state in specs/<slug>/evidence/
                                            │
                         /code-review + /security-review + /ponytail-review ──▶ fixes ──▶ spec: done
                                            │
                         /postmortem (+ /retro) ──▶ postmortem: draft ──▶ final
                                            │
                         /pr ──▶ CI green ──▶ human merges ──▶ CHANGELOG ──▶ spec: released
```

## Subagents

| Agent | Writes | When |
|---|---|---|
| `product` | nothing | `/review-spec`, every spec |
| `architect` | nothing | `/review-spec`, when modules, contracts, data, integrations, NFRs or security change |
| `design` | nothing | `/review-spec`, only when `design.md` exists |
| `explorer` | notes in `.scratch/` | `/implement-spec`, before the implementers |
| `implementer` | code, in its own worktree | one per ticket |
| `merger` | merge commits | after each implementer |

Reviewers report; the main session and the human decide. A subagent cannot talk to the human, so every decision stays in the main session.

## Statuses

The `status:` field in each file's frontmatter. The `PostToolUse` hook rejects any other value; `/board` (or `node .claude/hooks/sdlc.mjs board`) shows them all.

### Spec (`specs/<slug>/spec.md`)

| Status | Meaning | Who moves it here |
|---|---|---|
| `draft` | Written, not yet agreed | `/to-spec` |
| `approved` | Contract agreed, safe to break into tickets and build | **the human only**, usually at the end of `/review-spec` |
| `in-progress` | Implementation started | main session, when `/implement-spec` starts |
| `done` | All tickets closed, review findings fixed, every AC has a test, tests green on the integration branch | main session, after review |
| `released` | Merged into `main` and recorded in `CHANGELOG.md` | main session, after the human merges |
| `superseded` | Replaced by another spec (link it in the Changelog) | human |

Changing behaviour of an `approved` or later spec: edit the ACs, add a Changelog line, set it back to `draft`, and get approval again.

### Ticket (`specs/<slug>/issues/NN-*.md` and `specs/inbox/NN-*.md`)

`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human` (see `docs/agents/triage-labels.md`), plus:

| Status | Meaning |
|---|---|
| `in-progress` | An implementer has it |
| `blocked` | Cannot continue; the reason is under `## Comments` |
| `done` | Merged into the integration branch, its ACs have passing tests |
| `wontfix` | Dropped; the reason is under `## Comments` |

### Postmortem (`specs/postmortems/*.md`)

`draft` until the human reads it, then `final`. Each row of its Actions table is `open`, `done` or `dropped`; `/board` lists the open ones until they are handled.

## Bootstrap (once per project)

1. Vision, audience and first backlog in `docs/product.md` (`/grill-with-docs`).
2. `/setup-stack`: decisions as ADRs (stack, tests, accessibility checks, quality tools, data, deploy, secrets, observability, dependencies), then the wiring: `## Project` in `CLAUDE.md`, CI product checks, formatter hook, Dependabot, `.gitignore`.
3. Walking skeleton: `specs/skeleton/spec.md` through the normal flow. Every later feature builds on a path that already runs end to end with CI green.

## Intake

New requests and bug reports land in `specs/inbox/NN-<slug>.md` (template `specs/_templates/issue.md`, `status: needs-triage`, `spec: none`). `/triage` moves them: a bug goes to `/diagnosing-bugs`, a feature goes to the backlog in `docs/product.md` and later to `/to-spec`, the rest to `needs-info` or `wontfix`.

## Running `/implement-spec`

The skill does not know about statuses, so around it:

1. Refuse to start unless the spec is `approved`. Set it to `in-progress`.
2. Exploration subagent = `explorer`. Implementer subagent = `implementer` (it runs in its own worktree). Merger subagent = `merger`. Pass each one paths (spec, ticket, explorer notes), not copies of their content.
3. Set a ticket `in-progress` when its implementer starts, `done` when the merger reports green. Copy the implementer's spec gaps under the ticket's `## Comments`.
4. Spec with UI: run `/ui-evidence` once its UI tickets are merged. Mismatches join the review findings.
5. Review the integration branch with `/code-review` (bugs, standards, spec), `/security-review` (vulnerabilities in the diff) and `/ponytail-review` (what to delete). Fix the findings in one `implementer` run.
6. Run `node .claude/hooks/sdlc.mjs lint`: it fails while any AC lacks a test citing `<slug>/AC-N`. Then set the spec `done` and run `/postmortem`.

## Release

1. `/pr` writes the pull request from the integration branch into `main`, linking the spec and its tickets.
2. CI (`.github/workflows/ci.yml`) must be green on Linux and Windows.
3. The human merges. Merging and deploying are never automatic consequences of `done`.
4. Add the user-visible change to `CHANGELOG.md` under `Unreleased` (or under the new version when cutting one), then set the spec `released`.

Deployment, environments and rollback depend on the stack: record them in an ADR when it is chosen.

## Design

- **Once per project**, before the first UI feature: `docs/design/system.md` (tokens, components, voice), built with the `frontend-design` skill and the human. `/review-spec` triggers it when missing.
- **Per feature with UI**: `specs/<slug>/design.md`, one row per screen and state. Visual doubts are settled with `/prototype` (UI branch), not in prose.
- **Implementation**: UI tickets follow `system.md` and use `frontend-design` within it.
- **Proof**: `/ui-evidence` captures every state and checks keyboard and focus. Findings cite `docs/design/references.md`.
- **Automated accessibility** (axe via Playwright, framework lint rules) is chosen with the stack and recorded as an ADR.

## When to skip the spec

- **Bug:** `/diagnosing-bugs` → failing regression test → minimal fix. If it reached users, write an incident postmortem. If it shows an AC was wrong, fix the spec.
- **Refactor with no behaviour change:** existing tests are the contract. Use `/improve-codebase-architecture` for big ones.
- **Trivial change** (copy, config, dependency bump): just do it, with CI green.
- **Too big for one spec:** `/wayfinder` first, then `/to-spec` per destination.

## Tests and ACs

Every AC has at least one test whose name or comment cites `<slug>/AC-N` (e.g. `// login/AC-3`). `sdlc.mjs lint` (run by CI) fails a `done` or `released` spec with an uncited AC, and `/board` shows the gaps while the spec is `in-progress`. It proves a test mentions the AC, not that the test is good: that is the reviewer's job. AC tests are requested work, so ponytail's "one runnable check" minimum does not apply to them. A behaviour the code had to decide that no AC covers is a spec gap: report it, do not quietly pick.
