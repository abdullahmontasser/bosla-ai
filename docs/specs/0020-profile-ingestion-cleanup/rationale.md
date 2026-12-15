# Candidate profile and ingestion clean code

## Context

The 1720 line modal and 951 line card have separate persistence paths and can migrate independently.

## Options considered

One shared reducer would couple unrelated lifetimes. Splitting markup alone leaves timers and mutations in the dialogs.

## Rationale

useResumeImport owns upload, review and success. This keeps the existing integration boundary available for regression tests.

## References

Scope item 22. Related project specs 0006, 0013, 0017. The visual source is design.md.
