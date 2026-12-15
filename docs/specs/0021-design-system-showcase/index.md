# 0021. Design system showcase and visual QA

**Date**: 2026-12-15
**Status**: Accepted

## Summary

Give designers and engineers a bilingual workbench for inspecting the actual tokens and exercising component states.

## Requirements

- AC-1. Render /en/design-system and /ar/design-system with correct direction, localized labels, theme and language controls. Keep invalid locales unavailable.
- AC-2. Cover every tier of tokens and every token in the project inventory, compound layout primitives and agent states with interactive examples.
- AC-3. Verify with colocated Vitest suites, clean TypeScript and visual checks in both locales at desktop, tablet and phone sizes.

## Decision

The existing 485 line page uses sample colors and the capture script targets the landing page. Reusing production components exposes drift.

**Implementation skills**: develop, vitest, arabic-rtl-best-practices.

## Feature design

Keep the locale page on the server. Resolve params, validate locale and load the dictionary. Order the workbench by token inspection, layout, controls and agent interactions. Parse globals.css with PostCSS in a cached server function. Include both themes and scoped declarations. Compare the inventory to the source in a test. Show primitive values, semantic roles and actual component variants. Let visitors inspect values across themes. Render Surface, SplitWorkbench and WorkbenchSection with real slots. Retain the existing control, dialog and menu demonstrations.

Use local client islands for interactions. Drive AgentCopilotDrawer, AgentToolStepBadge, HitlApprovalBanner and MemoryFactPill with synthetic fixtures covering supported statuses, approval decisions, errors and reset. Never call providers or write profile data. Use design.md, logical spacing, visible focus and readable narrow layouts. Keep each view within 120 lines.

Extend visual QA to target both localized routes at 1440 by 900, 768 by 1024 and 375 by 812. Preserve landing checks. Fail on unavailable routes or failed captures. Include dark primitives in the inventory. Use Playwright Core with installed Chrome to cover light and dark modes, the open drawer, approval and error. Keep screenshots in scratch/qa and inspect for clipping, overflow and mirrored controls.

## Migration plan

Replace one visible section at a time behind the existing entry point. Keep authorization, server contracts and storage unchanged. You can revert the affected section with its hook without a data migration.

## Build plan

- Step 1 (AC-1, AC-2). Render both locales with interactive token inspection. Assert inventory coverage.
- Step 2 (AC-2). Compose layout, controls and agent examples. Test state transitions and resets.
- Step 3 (AC-3). Capture and inspect the viewport matrix and run typecheck and tests.

## Consequences

Smaller modules make state ownership visible. Integration tests must still cover transitions between sections.

## Follow-up

Use the [visual verification guide](verify.md) when tokens, primitives or agent states change.

## Rationale

See [the decision record](rationale.md).
