---
name: board
description: Show the SDLC board, every spec with its status, ticket progress, missing AC tests and next step, plus untriaged inbox items and open postmortem actions; then lint the spec files. Use when the user asks for status, "where are we", "what's next", or before starting work.
---

1. Run `node .claude/hooks/sdlc.mjs board` and `node .claude/hooks/sdlc.mjs lint`.
2. Show the board as is. For each spec with a next step, name the command to run. Mention untriaged inbox items and open postmortem actions if any.
3. Lint errors in frontmatter or sections: fix them. A missing AC test is fixed by writing the test, never by removing the AC. Never change a `status:` that only the human may set (see `docs/workflow.md`); ask instead.
