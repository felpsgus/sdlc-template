# Coding standards

Read at review time (`/code-review`), not during implementation. Judgment calls only: anything mechanical (a banned API, an import shape, a file location) belongs in a linter rule or a check, not here.

## Tests

- Test behaviour through public interfaces, at the seams the spec names. No tests of private functions or mocks of internal collaborators.
- Every AC has a test that cites its id (`AC-1`). Expected values come from the spec or a worked example, never recomputed the way the code does it.

## Code

- Use the vocabulary in `GLOSSARY.md` for names.
- Follow the ADRs in `docs/adr/`. Contradicting one needs a new ADR, not a quiet exception.

<!-- Add project rules here as postmortems and retros find them. Each rule: one line, the why, and a good/bad example if it is not obvious. -->
