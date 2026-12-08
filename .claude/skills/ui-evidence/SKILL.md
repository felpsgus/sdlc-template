---
name: ui-evidence
description: Run the app, drive it into every state listed in a spec's design.md, capture each one and check keyboard and focus, then fill the Evidence section. Use after the UI tickets of a spec are merged and before marking the spec done, or when the user asks to verify the UI.
argument-hint: "<spec-slug>"
---

Implementers cannot see the screen. This step is where someone actually looks, and leaves proof.

1. **Prepare.** Read `specs/<slug>/design.md`, the implementers' reports (how to reach each state) and the run command in the `## Project` section of `CLAUDE.md`. Start the app on the integration branch.
2. **Pick the browser.** Prefer Playwright (a small script under `specs/<slug>/evidence/capture.*`, or a Playwright MCP) because it saves files and can be rerun. Otherwise use whichever browser tool this session has. No browser at all: stop and ask the human to check by hand.
3. **Each row of the Screens and states table:** reach the state through the interface (or with a test fixture or mocked response for loading and error), capture it at the widths in `docs/design/system.md`, and compare with the row and the design system. Save as `specs/<slug>/evidence/<screen>-<state>-<width>.png`.
4. **Keyboard and focus:** tab through the main flow, trigger an error, open and close each dialog. Note where focus lands and whether it is visible. If an accessibility checker is configured (see `docs/adr/`), run it and keep its report next to the captures.
5. **Record.** Fill `## Evidence` in `design.md`: per row, the file, the commit, and `ok` or the mismatch. A capture you looked at but could not save is written as "inspected, not persisted", never as a file. A state you could not reach is "not verified", with the reason.
6. **Mismatches** become findings for the code-review fix run, or spec gaps if `design.md` never said. A screenshot does not prove screen-reader behaviour: say so when it matters.
