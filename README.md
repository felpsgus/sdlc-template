# sdlc-template

A small, cross-platform starting point for spec-driven (SDD) and test-driven (TDD) development with Claude Code, built on [Matt Pocock's engineering skills](https://github.com/mattpocock/skills).

- **Specs with status.** Every feature is a spec with verifiable acceptance criteria, sliced into tickets, each with a status in its frontmatter.
- **One agent per job.** `product`, `architect` and `design` review a draft spec in parallel before approval; `explorer`, `implementer` (in its own git worktree, test first) and `merger` build it. The main session orchestrates and talks to the human.
- **Design that holds together.** One design system per project (built with `frontend-design`), a `design.md` per feature with every screen state, `/prototype` for visual doubts and `/ui-evidence` to capture each state as proof.
- **Lean code.** [ponytail](https://github.com/DietrichGebert/ponytail) is enabled; `/ponytail-review` runs next to `/code-review`.
- **Learn after.** Closing a spec ends in a blameless postmortem whose lessons become concrete changes.
- **Light guardrails.** Two Node hooks: a board of spec statuses at session start, and a lint that rejects invalid statuses or a spec without ACs. No Bash or Python needed, so it runs on Windows, macOS and Linux.

## Requirements

Claude Code, Git and Node.js 18+.

## Start a project

1. **Use this template** on GitHub (or copy the files), then open Claude Code in the new repo.
2. Accept the `mattpocock-skills`, `frontend-design` and `ponytail` plugins when prompted (all enabled in `.claude/settings.json`).
3. Describe the product. Choose the stack with an ADR and fill in the `## Project` section of `CLAUDE.md`.
4. First feature: `/grill-with-docs` → `/to-spec` → `/review-spec` → approve → `/to-tickets` → `/implement-spec` → `/postmortem`.
5. Existing codebase? Run `/graphify` (if you have it) so `explorer` and `architect` query the graph instead of walking files.

The full lifecycle, statuses and exceptions (bugs, refactors, trivial changes) are in [docs/workflow.md](docs/workflow.md).

## Layout

| Path | What |
|---|---|
| `CLAUDE.md` | Flow, rules and the agent-skills configuration |
| `CODING_STANDARDS.md` | Judgment rules applied at review |
| `docs/workflow.md` | Lifecycle, statuses, who changes them |
| `docs/design/` | Project design system and the references design findings cite |
| `docs/agents/` | Configuration read by the mattpocock skills (tracker, labels, domain docs) |
| `specs/<slug>/` | `spec.md` and `issues/NN-*.md` per feature |
| `specs/postmortems/` | Postmortems |
| `specs/_templates/` | Spec, design, ticket and postmortem templates |
| `.claude/agents/` | Reviewers `product`, `architect`, `design`; builders `explorer`, `implementer`, `merger` |
| `.claude/skills/` | `/board`, `/review-spec`, `/ui-evidence`, `/postmortem` |
| `.claude/hooks/sdlc.mjs` | Board and lint, also usable by hand: `node .claude/hooks/sdlc.mjs board` |

## Credits

Inspired by [JoaoCampista/sdlc-template](https://github.com/JoaoCampista/sdlc-template). Workflow skills by [Matt Pocock](https://github.com/mattpocock/skills); `docs/agents/domain.md` is adapted from them (MIT).
