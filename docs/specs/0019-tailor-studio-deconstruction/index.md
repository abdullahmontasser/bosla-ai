# 0019. Tailor studio monolith deconstruction

**Date**: 2026-12-15
**Status**: Accepted

## Summary

Let candidates edit and export a streamed resume while each studio panel stays independently testable.

## Requirements

- AC-1. Keep the wizard entry point, props, exported helpers and all six steps. Each resulting studio view has fewer than 120 lines.
- AC-2. Preserve partial output, stop, failure, retry, completed history, duplicate warnings, edits, ATS and outreach in both locales.
- AC-3. Send the edited document by POST with the same PDF options, fallback request, filename and error recovery. All tailor suites pass.

## Decision

The 4181 line wizard receives text from StudioContainer and builds its own PDF request. Separate hooks can preserve that boundary.

**Implementation skills**: develop, vitest, arabic-rtl-best-practices.

## Feature design

StudioContainer uses useStudioTransport as the only transport owner. It cancels stale reads and decodes partial UTF8 chunks. Returning to the same completed resume keeps local edits. It supplies status, text and callbacks. useTailorStream consumes those props with parseTailoredStream and the existing initial resume data. Keep edits through unrelated renders. A new run takes its content from fresh stream data. When switching completed resumes clear prior approvals and edits. Restore valid stored bullets and approvals for the selected ID ahead of initial content. Ignore malformed storage. Keep the latest instructions and excluded skills in the generation request. useTailorSteps owns transitions from intake through calibration, resume, ATS, outreach and export. Keep the existing gates and navigation.

useTailorHistory reads getTailoredResumeHistoryAction by resume language. Ignore stale responses, deduplicate normalized role and company, show five per page and confirm replacement of work. Keep editor state above conditional panels. Compose small step headers, bodies and controls with typed domain inputs.

useTailorPdfConfig owns template callbacks, accent, font, page mode, density and download state. POST current identity, summary, experiences, categorized skills, education, projects, language and options to /api/resumes/{id}/pdf. Use the resume language for skill headings and for both requests. Keep error messages in the interface language. On a failed HTTP status retry the existing GET query. This compatibility path uses the saved resume and profile, so unsaved edits are only guaranteed on POST. Release the blob URL after download. Show a localized retryable error and clear busy state on failure.

## Migration plan

Replace one visible section at a time behind the existing entry point. Keep authorization, server contracts and storage unchanged. You can revert the affected section with its hook without a data migration.

## Build plan

- Step 1 (AC-1, AC-2). Trace intake through streaming to an editable resume and test partial updates.
- Step 2 (AC-1, AC-2). Extract history, step transitions, editor sections, ATS and outreach. Test switching and restoration.
- Step 3 (AC-3). Connect preview and export to the same draft. Assert POST fields, fallback and failure recovery.

## Consequences

Smaller modules make state ownership visible. Integration tests must still cover transitions between sections.

## Follow-up

Check these flows again when the underlying contracts change.

## Rationale

See [the decision record](rationale.md).
