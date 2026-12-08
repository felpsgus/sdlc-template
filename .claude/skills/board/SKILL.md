---
name: board
description: Show the SDLC board, every spec with its status, ticket progress and next step, and lint the spec files. Use when the user asks for status, "where are we", "what's next", or before starting work.
---

1. Run `node .claude/hooks/sdlc.mjs board` and `node .claude/hooks/sdlc.mjs lint`.
2. Show the board as is. For each spec with a next step, name the command to run.
3. Lint errors in frontmatter or sections: fix them. Never change a `status:` that only the human may set (see `docs/workflow.md`); ask instead.
