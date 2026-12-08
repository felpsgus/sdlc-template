# Design references

Cite these by name in findings instead of personal taste. Pointers only: read the source when a finding depends on it.

| Reference | Use it for |
|---|---|
| [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/) | Contrast, keyboard, focus, labels, error identification. Target level AA |
| [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/) | Keyboard and screen-reader behaviour of dialogs, menus, tabs, comboboxes |
| [Nielsen's 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Visibility of status, error prevention, recovery, consistency |
| [GOV.UK Design System patterns](https://design-system.service.gov.uk/patterns/) | Well-tested patterns for forms, validation messages, empty and error states |
| [Laws of UX](https://lawsofux.com/) | Choice overload, target size, proximity, response time |
| [Angular CDK a11y](https://material.angular.dev/cdk/a11y/overview) | Focus trapping, live announcer, focus monitoring in Angular projects |
| `frontend-design` skill | Visual direction, type and color choices, avoiding templated defaults |
| `/prototype` skill (UI branch) | Comparing radically different layouts before deciding |

Project-specific decisions (component library, a11y tooling) go in `docs/adr/`, not here.
