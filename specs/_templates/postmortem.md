---
title: <Title>
kind: feature
spec: <slug, or none for incidents>
status: draft
date: <YYYY-MM-DD>
---

<!-- Lives at specs/postmortems/YYYY-MM-DD-<slug>.md. kind: feature (closing a spec) or incident (a bug that escaped). Blameless. Every claim points at evidence. -->

## Summary

Three lines: what was delivered or what broke, and the one lesson that matters most.

## Timeline

<!-- Incidents: hh:mm -> event. Features: the main milestones, or delete this section. -->

## What went well

## What went wrong

### <Problem>

- Symptom:
- Root cause:
- How it was detected:
- Fix: <commit / issue>

## Spec gaps

<!-- Behaviour the code had to decide that the spec did not say, and ACs that were wrong or missing. Each becomes a spec change or an action. -->

- none

## Actions

<!-- Status: open, done or dropped. /board lists open rows until they are handled. -->

| Action | Type (spec / standard / adr / check / retro) | Status |
|---|---|---|
| none | | |

## Evidence

- <commit, test file, issue path>
