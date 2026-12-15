# 0020. Candidate profile and ingestion clean code

**Date**: 2026-12-15
**Status**: Accepted

## Summary

Let candidates review a parsed resume and edit experience without losing draft changes.

## Requirements

- AC-1. Keep ImportResumeModal and ExperienceCard public contracts. Each resulting view stays within 120 lines.
- AC-2. Preserve upload validation, five editable review steps, section merge choices, skill categorization and success callbacks.
- AC-3. Preserve experience create, edit, delete, bullet editing and ordering. Both flows use hairlines, logical utilities and no nested cards.

## Decision

The 1720 line modal and 951 line card have separate persistence paths and can migrate independently.

**Implementation skills**: develop, vitest, arabic-rtl-best-practices.

## Feature design

useResumeImport owns upload, review and success. Keep the existing file types and 10 MiB limit. Send only file to parseResumeAction for PDF or DOCX. Prefer profileLanguage over locale for review and skill categorization. Keep the parsed language in editedData. Keep the returned parsed ID and editable payload together. Review identity, experience, education, skills and projects. Default skills to append and other sections to replace. Preserve categorizeSkillsAction. Send parsedResumeId, targetProfileId from profileId, mergeConfig and editedData to commitParsedResumeAction. Prevent duplicate commits and dismissal while busy. Preserve the draft on failure. On success notify once and close after the existing delay. Clean up pending timers and isolate each new import.

useExperienceForm owns validation, dates, current role, bullets and edit state. Keep /api/profile/experiences and its item routes, existing verbs and response handling. Retain /api/profile/reorder and parent updates. Roll back optimistic ordering on rejection or HTTP failure. Send sortOrder on creation and omit it on edits so they preserve the order saved by the reorder endpoint. Preserve the XYZ builder, verb insertion and onFixBullet. Keep metric feedback and editing controls accessible. Compose one surface with divided rows, dialog header, fields and footer. Limit changes to the two flows and their integration points.

## Migration plan

Replace one visible section at a time behind the existing entry point. Keep authorization, server contracts and storage unchanged. You can revert the affected section with its hook without a data migration.

## Build plan

- Step 1 (AC-1, AC-2). Trace upload through parse, review and commit with mocked actions.
- Step 2 (AC-1, AC-2). Split step editors and exercise language, merge, error and reset paths.
- Step 3 (AC-3). Extract experience form and rows. Verify mutations, ordering, RTL spacing and keyboard controls.

## Consequences

Smaller modules make state ownership visible. Integration tests must still cover transitions between sections.

## Follow-up

Check these flows again when the underlying contracts change.

## Rationale

See [the decision record](rationale.md).
