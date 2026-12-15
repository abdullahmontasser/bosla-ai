# Design system showcase and visual QA

## Context

The existing 485 line page uses sample colors and the capture script targets the landing page. Reusing production components exposes drift.

## Options considered

A static gallery cannot expose interaction bugs. An external catalog duplicates the app theme and locale boundary.

## Rationale

Keep the locale page on the server. This keeps the existing integration boundary available for regression tests.

## References

Scope item 23. Related project specs 0003, 0017, 0018. The visual source is design.md.
