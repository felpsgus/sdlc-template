# Coding standards

Read at review time (`/code-review`), not during implementation. Judgment calls only: anything mechanical (a banned API, an import shape, a file location, a layering rule) belongs in a linter rule or an architecture test, not here.

## Tests

- Test behaviour through public interfaces, at the seams the spec names. No tests of private functions or mocks of internal collaborators.
- Every AC has a test that cites `<slug>/AC-N` (e.g. `login/AC-2`); `sdlc.mjs lint` enforces it for done specs. Expected values come from the spec or a worked example, never recomputed the way the code does it.
- Assert the effect, not only the response: after a write, check what was stored; after a refused or failed operation, check that nothing was stored.
- A behaviour that looks odd but is intended gets a test whose name says so (e.g. `token issued before logout stays valid until it expires`), so changing it is a conscious act.
- A fixed bug gets a regression test that failed before the fix.
- Mocks that return defaults for anything not configured (null, zero, empty) hide wrong setups: the test passes or fails for the wrong reason. Configure the call the code really makes; prefer strict mocks for identity and user context.
- A test that "has always failed" is a finding, not noise: it may never have tested what its name says.
- Weakening a test to get green (loosened assertion, skipped test, extra mock, deleted case) is a blocking finding.

## Code

- Use the vocabulary in `GLOSSARY.md` for names.
- Follow the ADRs in `docs/adr/`. Contradicting one needs a new ADR, not a quiet exception.
- A business rule used in more than one place lives in one pure function that receives everything it needs (data, current time) and that every caller uses, including the code that builds the text a screen shows. Edge cases (empty, null) are where copies diverge first.
- A validation never destroys user data as a side effect: it blocks the action, tells the user, and keeps the state.
- Retries only for reads or idempotent operations. When a dependency is unavailable, refuse the operation clearly instead of writing partial or unverified data.
- Null and empty mean different things and each one is decided explicitly (e.g. null = keep or old behaviour, empty = clear).

## Security

- No secrets in the repo, logs, error messages or test fixtures. Config comes from the environment or a secret store. Passwords, tokens and authorization headers never appear in logs, at any level.
- Validate untrusted input at the boundary where it enters; check authorization on the server for every action, not only by hiding UI.
- Errors shown to users never leak stack traces, queries or internal ids; they carry a trace id so the log can be found.
- A new dependency needs a reason; prefer what the platform or an existing dependency already does. Confirm it exists and is the official package before adding it: models suggest plausible names that do not exist or belong to someone else.

## Change size

- Keep each ticket's diff reviewable: under about 300 changed lines of non-generated code. A spec whose pull request is several times that should have been more than one spec. A huge diff approved in minutes was not reviewed.

<!-- Add project rules here as postmortems and retros find them. Each rule: one line, the why, and a good/bad example if it is not obvious. -->
