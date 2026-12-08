# Workflow

Spec first, test first, learn after. Each step is a skill; the main session orchestrates and owns every status change, subagents do the work and report.

```
idea ──/grill-with-docs──▶ /to-spec ──▶ spec: draft (+ design.md if UI)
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
                         /code-review + /ponytail-review ──▶ fixes ──▶ spec: done
                                            │
                         /postmortem (+ /retro) ──▶ postmortem: draft ──▶ final
```

## Subagents

| Agent | Writes | When |
|---|---|---|
| `product` | nothing | `/review-spec`, every spec |
| `architect` | nothing | `/review-spec`, when modules, contracts, data or integrations change |
| `design` | nothing | `/review-spec`, only when `design.md` exists |
| `explorer` | notes in `.scratch/` | `/implement-spec`, before the implementers |
| `implementer` | code, in its own worktree | one per ticket |
| `merger` | merge commits | after each implementer |

Reviewers report; the main session and the human decide. A subagent cannot talk to the human, so every decision stays in the main session.

## Statuses

The `status:` field in each file's frontmatter. The `PostToolUse` hook rejects any other value; `node .claude/hooks/sdlc.mjs board` shows them all.

### Spec (`specs/<slug>/spec.md`)

| Status | Meaning | Who moves it here |
|---|---|---|
| `draft` | Written, not yet agreed | `/to-spec` |
| `approved` | Contract agreed, safe to break into tickets and build | **the human only**, usually at the end of `/review-spec` |
| `in-progress` | Implementation started | main session, when `/implement-spec` starts |
| `done` | All tickets closed, review findings fixed, tests green | main session, after review |
| `superseded` | Replaced by another spec (link it in the Changelog) | human |

Changing behaviour of an `approved` or later spec: edit the ACs, add a Changelog line, set it back to `draft`, and get approval again.

### Ticket (`specs/<slug>/issues/NN-*.md`)

`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human` (see `docs/agents/triage-labels.md`), plus:

| Status | Meaning |
|---|---|
| `in-progress` | An implementer has it |
| `blocked` | Cannot continue; the reason is under `## Comments` |
| `done` | Merged into the integration branch, its ACs have passing tests |
| `wontfix` | Dropped; the reason is under `## Comments` |

### Postmortem (`specs/postmortems/*.md`)

`draft` until the human reads it, then `final`.

## Running `/implement-spec`

The skill does not know about statuses, so around it:

1. Refuse to start unless the spec is `approved`. Set it to `in-progress`.
2. Exploration subagent = `explorer`. Implementer subagent = `implementer` (it runs in its own worktree). Merger subagent = `merger`. Pass each one paths (spec, ticket, explorer notes), not copies of their content.
3. Set a ticket `in-progress` when its implementer starts, `done` when the merger reports green. Copy the implementer's spec gaps under the ticket's `## Comments`.
4. Spec with UI: run `/ui-evidence` once its UI tickets are merged. Mismatches join the review findings.
5. Review the integration branch with `/code-review` (bugs, standards, spec) and `/ponytail-review` (what to delete). Fix the findings in one `implementer` run, then set the spec `done` and run `/postmortem`.

## Design

- **Once per project**, before the first UI feature: `docs/design/system.md` (tokens, components, voice), built with the `frontend-design` skill and the human. `/review-spec` triggers it when missing.
- **Per feature with UI**: `specs/<slug>/design.md`, one row per screen and state. Visual doubts are settled with `/prototype` (UI branch), not in prose.
- **Implementation**: UI tickets follow `system.md` and use `frontend-design` within it.
- **Proof**: `/ui-evidence` captures every state and checks keyboard and focus. Findings cite `docs/design/references.md`.
- **Automated accessibility** (axe via Playwright, framework lint rules) is chosen with the stack and recorded as an ADR.

## When to skip the spec

- **Bug:** `/diagnosing-bugs` → failing regression test → minimal fix. If it reached users, write an incident postmortem. If it shows an AC was wrong, fix the spec.
- **Refactor with no behaviour change:** existing tests are the contract. Use `/improve-codebase-architecture` for big ones.
- **Trivial change** (copy, config, dependency bump): just do it.
- **Too big for one spec:** `/wayfinder` first, then `/to-spec` per destination.

## Tests and ACs

Every AC has at least one test whose name or comment cites its id (`AC-3`). The reviewer checks this. AC tests are requested work, so ponytail's "one runnable check" minimum does not apply to them. A behaviour the code had to decide that no AC covers is a spec gap: report it, do not quietly pick.
