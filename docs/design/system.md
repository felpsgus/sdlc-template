# Design system

<!--
The single visual reference for this project. Create it once, before the first UI feature, by calling the
`frontend-design` skill with the product brief (subject, audience, the interface's primary job). Keep the
plan it produces here, after reviewing it against the brief. The `design` reviewer checks specs against this
file and the `implementer` follows it. Change it deliberately: a Changelog line, and an ADR if the change is
hard to reverse (a new UI library, a rebrand).
-->

status: not created yet

## Brief

- Subject: <what the product is>
- Audience: <who uses it, in what situation>
- Primary job of the interface: <the one thing it must make easy>

## Principles

<!-- Three to five, specific to this product. "Clean and modern" is not a principle. -->

1. <principle>

## Color

| Token | Hex | Use |
|---|---|---|
| `color-bg` | | page background |
| `color-text` | | body text |
| `color-primary` | | primary actions |
| `color-danger` | | errors, destructive actions |

Contrast: text and interactive elements meet WCAG 2.2 AA (4.5:1 for text, 3:1 for large text and UI parts).

## Typography

| Role | Family | Size / line height | Weight |
|---|---|---|---|
| Body | | | |
| Heading | | | |

## Spacing and layout

- Spacing scale: <e.g. 4, 8, 12, 16, 24, 32, 48>
- Breakpoints: <values>, mobile first.
- Alignment and grid: <rule>

## Components

<!-- Inventory of what exists. A spec reuses these before proposing new ones. Add a row when a new component lands. -->

| Component | Where it lives | Variants and states | Notes |
|---|---|---|---|
| | | | |

## Voice and copy

- Tone: <e.g. direct, plain words, no jargon>
- Errors say what happened and what to do next, never only "something went wrong".
- Single source for interface copy: <i18n files / constants path>.

## Interaction and accessibility floor

- Every action is reachable by keyboard, with visible focus.
- Focus moves predictably after dialogs, errors and navigation.
- Motion respects `prefers-reduced-motion`.
- Works down to <smallest supported width>.

## Changelog

- <YYYY-MM-DD>: created.
