# Triage labels

The skills speak in five canonical triage roles. Here they are values of the `status:` field of a ticket in `specs/<slug>/issues/`.

| Role in mattpocock/skills | Our `status:` value | Meaning |
|---|---|---|
| `needs-triage` | `needs-triage` | Needs evaluation |
| `needs-info` | `needs-info` | Waiting on more information |
| `ready-for-agent` | `ready-for-agent` | Fully specified, an implementer subagent can take it |
| `ready-for-human` | `ready-for-human` | Needs a human (judgment, external access, manual testing) |
| `wontfix` | `wontfix` | Will not be actioned |

This repo adds three delivery states the skills do not define: `in-progress`, `blocked`, `done`. See `docs/workflow.md`.
