# Issue tracker: local markdown in `specs/`

Specs, tickets and postmortems live as markdown files under `specs/`, versioned with the code. This repo **overrides** the skills' default `.scratch/` location: use `specs/` wherever a skill says `.scratch/`.

## Conventions

- One feature per directory: `specs/<feature-slug>/`.
- The spec is `specs/<feature-slug>/spec.md`, built from `specs/_templates/spec.md`. Keep the template's frontmatter and its `## Acceptance Criteria` section with `AC-N` ids, on top of whatever sections the skill writes.
- Tickets are one file each at `specs/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, built from `specs/_templates/issue.md`. Never one combined tickets file.
- State is the `status:` field in the frontmatter, not a `Status:` line. Valid values are in `docs/workflow.md`; a hook rejects anything else.
- Blocking edges go in the `blocked_by:` field (`none`, or ticket numbers like `01, 02`). A ticket is unblocked when every ticket it lists is `done`.
- Comments and history append to the bottom of the file under `## Comments`.
- Postmortems live at `specs/postmortems/YYYY-MM-DD-<slug>.md`, built from `specs/_templates/postmortem.md`.

## When a skill says "publish to the issue tracker"

Create the file under `specs/<feature-slug>/` from the matching template.

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user normally passes the path or the ticket number.

## When a skill says "close" or "resolve" a ticket

Set `status: done` (or `wontfix`) in its frontmatter and append a one-line note under `## Comments` with the commit that resolved it.

## Wayfinding operations

Used by `/wayfinder`. Maps are planning, not specs, so they stay out of `specs/`:

- **Map**: `.scratch/<effort>/map.md`.
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md` with `Type:` (`research`/`prototype`/`grilling`/`task`) and `Status:` (`claimed`/`resolved`) lines.
- **Blocking**: a `Blocked by: NN, NN` line. **Frontier**: open, unblocked, unclaimed files; lowest number wins.
- **Resolve**: append `## Answer`, set `Status: resolved`, add a gist and link to the map's Decisions so far.

When the map reaches its destination, its output feeds `/to-spec`.
