---
title: <Feature title>
status: draft
created: <YYYY-MM-DD>
updated: <YYYY-MM-DD>
---

<!-- Lives at specs/<slug>/spec.md. Statuses: draft -> approved -> in-progress -> done -> released (or superseded). Only the human moves draft -> approved. -->

## Problem Statement

The problem, from the user's perspective.

## Solution

The solution, from the user's perspective.

## User Stories

1. As a <actor>, I want <feature>, so that <benefit>.

## Acceptance Criteria

<!-- Observable and verifiable. Each one gets a test that cites "<slug>/AC-N" in its name or a comment (e.g. `// login/AC-2`); `sdlc.mjs lint` fails a done spec otherwise. Cover errors and limits, not only the happy path. An NFR that must be proven gets its own AC. -->

- **AC-1.** <observable behaviour>
- **AC-2.** <error or limit case>

## Non-functional Requirements

<!-- Only what this feature changes or must guarantee; write "none beyond the project defaults" otherwise. Measurable: a number, a limit, a standard. -->

- Performance: <e.g. list loads in under 1 s with 10k rows>
- Availability and failure: <what happens when a dependency is down or slow>
- Accessibility: <WCAG 2.2 AA, or what applies>

## Security and Privacy

<!-- Answer each line; "not applicable" is a valid answer, a blank is not. -->

- Data: <what personal or sensitive data is read, stored or sent; retention>
- Access: <who may do this; how authorization is checked>
- Input and abuse: <untrusted inputs, validation, rate limits>
- Secrets: <new keys or credentials and where they live (never in the repo)>

## Implementation Decisions

Modules touched, interfaces, schema and API contracts, architectural decisions. No file paths or code snippets.

## Testing Decisions

The seams under test (prefer existing ones, the highest possible, ideally one), what each catches and misses, prior art in the codebase.

## Out of Scope

- <explicit>
- Do not touch: <modules, files or contracts this feature must not change, or "nothing specific">

## Open Questions

- none

## Changelog

- <YYYY-MM-DD>: created.
