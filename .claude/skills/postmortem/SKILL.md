---
name: postmortem
description: Write a blameless postmortem into specs/postmortems/, for a spec that reached done or for a bug that escaped to users. Use when the board says "needs /postmortem", after closing a spec, or after an incident fix.
argument-hint: "<spec-slug> | incident <short title>"
---

A postmortem turns what happened into changes that stop it happening again. No blame, no guesses.

1. **Gather evidence.** Spec and its tickets (including `## Comments`), `git log` of the work, the code-review findings and implementer reports from this conversation, test results. For an incident: the reproduction, the fix commit, how it was detected. If evidence is missing, write "unknown", do not fill the gap.
   - **Incidents: collect production evidence first**, before anything else: logs, stored snapshots, record history. Log retention is short and the proof disappears. Build the timeline from that data and test hypotheses one round at a time, discarding each with evidence, before naming a root cause.
2. **Write** `specs/postmortems/YYYY-MM-DD-<slug>.md` from `specs/_templates/postmortem.md` (`kind: feature` or `incident`, `spec: none` for incidents with no spec). Every claim points at a commit, file or test.
3. **Spec gaps.** Each behaviour the code decided without an AC, and each wrong AC, becomes either a spec edit now (Changelog line) or an action.
4. **Actions.** Each lesson becomes one concrete change with a type: `spec` (template or spec), `standard` (`CODING_STANDARDS.md`), `adr`, `check` (test, lint rule, hook), or `retro` (the agents' environment: suggest running `/retro`). "Be more careful" is not an action. An incident is only closed when it leaves at least one `check` behind (a test or hook that fails if it comes back); the lint refuses a `final` incident postmortem without one. New rows start `open`; mark them `done` or `dropped` when handled, since `/board` keeps listing open ones.
5. Leave `status: draft`, show the human the Summary and Actions, and set `final` when they agree. Apply the `spec` and `standard` actions they approve.
