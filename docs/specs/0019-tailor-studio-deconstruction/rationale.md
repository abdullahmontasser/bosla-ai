# Tailor studio monolith deconstruction

## Context

The 4181 line wizard receives text from StudioContainer and builds its own PDF request. Separate hooks can preserve that boundary.

## Options considered

Moving only JSX leaves effect ownership unclear. A global store adds a second copy of controlled inputs.

## Rationale

Keep StudioContainer as the only transport owner. This keeps the existing integration boundary available for regression tests.

## References

Scope item 21. Related project specs 0007, 0015, 0017. The visual source is design.md.
