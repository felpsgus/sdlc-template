# Coding standards

Read at review time (`/code-review`), not during implementation. Judgment calls only: anything mechanical (a banned API, an import shape, a file location) belongs in a linter rule or a check, not here.

## Tests

- Test behaviour through public interfaces, at the seams the spec names. No tests of private functions or mocks of internal collaborators.
- Every AC has a test that cites `<slug>/AC-N` (e.g. `login/AC-2`); `sdlc.mjs lint` enforces it for done specs. Expected values come from the spec or a worked example, never recomputed the way the code does it.

## Code

- Use the vocabulary in `GLOSSARY.md` for names.
- Follow the ADRs in `docs/adr/`. Contradicting one needs a new ADR, not a quiet exception.

## Security

- No secrets in the repo, logs, error messages or test fixtures. Config comes from the environment or a secret store.
- Validate untrusted input at the boundary where it enters; check authorization on the server for every action, not only by hiding UI.
- Errors shown to users never leak stack traces, queries or internal ids.
- A new dependency needs a reason; prefer what the platform or an existing dependency already does.

<!-- Add project rules here as postmortems and retros find them. Each rule: one line, the why, and a good/bad example if it is not obvious. -->
