# sdlc-template

A small, cross-platform starting point for spec-driven (SDD) and test-driven (TDD) development with Claude Code, built on [Matt Pocock's engineering skills](https://github.com/mattpocock/skills).

- **Specs with status.** Every feature is a spec with verifiable acceptance criteria, sliced into tickets, each with a status in its frontmatter.
- **One agent per job.** `product`, `architect` and `design` review a draft spec in parallel before approval; `explorer`, `implementer` (in its own git worktree, test first) and `merger` build it. The main session orchestrates and talks to the human.
- **Design that holds together.** One design system per project (built with `frontend-design`), a `design.md` per feature with every screen state, `/prototype` for visual doubts and `/ui-evidence` to capture each state as proof.
- **Lean code.** [ponytail](https://github.com/DietrichGebert/ponytail) is enabled; `/ponytail-review` runs next to `/code-review`.
- **Secure and measurable specs.** Every spec answers non-functional and security questions; `/security-review` runs at review.
- **Release is a step, not an assumption.** `/pr`, CI green, the human merges, a `CHANGELOG.md` line, then the spec is `released`.
- **Learn after.** Closing a spec ends in a blameless postmortem whose lessons become concrete changes; open actions stay on the board until handled.
- **Light guardrails.** Three Node hooks: a board at session start, a lint on every spec edit, and a fail-closed guard that keeps pushes to `main`, force pushes and merges with the human. A CI on Linux and Windows fails a done spec whose ACs have no test citing them. No Bash or Python needed.
- **Verify, don't trust.** The main session reruns the tests after every merge, reviews the test diff for weakened tests, and an incident only closes when it leaves a test or hook behind.

## Requirements

Claude Code, Git and Node.js 20+.

## Start a project

1. **Use this template** on GitHub (or copy the files), then open Claude Code in the new repo.
2. Accept the `mattpocock-skills`, `frontend-design` and `ponytail` plugins when prompted (all enabled in `.claude/settings.json`).
3. Describe the product and fill in `docs/product.md`. Then `/setup-stack`: it records the stack decisions as ADRs, fills the `## Project` section of `CLAUDE.md`, the CI, the formatter hook and Dependabot, and opens a walking-skeleton spec.
4. First feature: `/grill-with-docs` → `/to-spec` → `/review-spec` → approve → `/to-tickets` → `/implement-spec` → `/postmortem` → `/pr` and release.
5. Existing codebase? Run `/graphify` (if you have it) so `explorer` and `architect` query the graph instead of walking files.

The full lifecycle, statuses and exceptions (bugs, refactors, trivial changes) are in [docs/workflow.md](docs/workflow.md).

## Layout

| Path | What |
|---|---|
| `CLAUDE.md` | Flow, rules and the agent-skills configuration |
| `CODING_STANDARDS.md` | Judgment rules applied at review, including security |
| `CHANGELOG.md` | User-visible changes per release |
| `.github/workflows/ci.yml` | Tooling tests, spec lint and AC traceability on Linux and Windows |
| `.github/dependabot.yml` | Weekly updates for CI actions (product ecosystems added by `/setup-stack`) |
| `docs/product.md` | Vision, success measures, backlog |
| `docs/workflow.md` | Lifecycle, statuses, who changes them, intake, release |
| `docs/design/` | Project design system and the references design findings cite |
| `docs/agents/` | Configuration read by the mattpocock skills (tracker, labels, domain docs) |
| `specs/<slug>/` | `spec.md` and `issues/NN-*.md` per feature |
| `specs/inbox/` | Untriaged requests and bug reports |
| `specs/postmortems/` | Postmortems |
| `specs/_templates/` | Spec, design, ticket and postmortem templates |
| `.claude/agents/` | Reviewers `product`, `architect`, `design`; builders `explorer`, `implementer`, `merger` |
| `.claude/skills/` | `/setup-stack`, `/board`, `/review-spec`, `/ui-evidence`, `/postmortem` |
| `.claude/hooks/sdlc.mjs` | Board and lint, also usable by hand: `node .claude/hooks/sdlc.mjs board` |

## Credits

Inspired by [JoaoCampista/sdlc-template](https://github.com/JoaoCampista/sdlc-template). Workflow skills by [Matt Pocock](https://github.com/mattpocock/skills); `docs/agents/domain.md` is adapted from them (MIT).
