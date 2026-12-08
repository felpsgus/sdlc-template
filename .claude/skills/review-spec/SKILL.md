---
name: review-spec
description: Review a draft spec with the product, architect and design subagents in parallel, merge their findings and bring the human the decisions before approval. Use after /to-spec, when a spec is in draft, or when the user asks to review or approve a spec.
argument-hint: "<spec-slug>"
---

The cheapest place to fix a mistake is the draft. This step finds what the spec leaves the implementer to guess.

1. **Check.** Read `specs/<slug>/spec.md`; it must be `draft` (the board says which). If the spec has a user interface:
   - `docs/design/system.md` still says `status: not created yet` → create it first with the human, calling the Skill tool with `frontend-design` (see the comment at the top of that file). It is a one-time step per project.
   - No `specs/<slug>/design.md` → write it from `specs/_templates/design.md`, from what the spec and the conversation already say.
2. **Fan out, in parallel, with paths only:**
   - `product`: always.
   - `architect`: when the spec touches modules, contracts, persistence or integrations (almost always outside a pure copy or UI tweak).
   - `design`: only when `design.md` exists.
3. **Merge.** Deduplicate, order by severity (`blocker`, `gap`, `nit`). Drop findings that only restate a preference.
4. **Apply what needs no decision**: missing ACs with an obvious answer, glossary wording, missing states with an obvious behaviour. Add a Changelog line to the spec.
5. **Ask the human the rest**, one question at a time, each with the recommendation first. Proposed ADRs go through `/domain-modeling` rules (hard to reverse, surprising, a real trade-off).
   - **Open visual question** (layout, hierarchy, how a flow should feel) that words will not settle: offer to call the Skill tool with `prototype` (UI branch) for a few radically different variants on a throwaway route. Once the human picks one, record the choice and the prototype branch under Reference in `design.md`. Needs a runnable app; before the skeleton exists, sketch ASCII wireframes in `design.md` instead.
6. **Close.** Summarise what changed and what is still open. Ask whether to approve. Only on a clear yes, set `status: approved` with a Changelog line naming the date and that the human approved it.
