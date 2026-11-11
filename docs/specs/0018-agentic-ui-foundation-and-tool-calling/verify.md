# Verify: Agentic UI foundation and tool calling · spec 0018 · updated 2026-11-11

_Steps derived from spec 0018 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual

- [ ] Mount `AgentCopilotDrawer` on workbench → trigger button renders with sparkles icon and localized label → AC-1
- [ ] Click Copilot trigger on desktop viewports (>= 1024px) → non modal drawer slides out with `--drawer-slide-from: 100%` in LTR and `-100%` in RTL without focus trap or body scroll lock → AC-1
- [ ] Resize viewport to mobile (< 1024px) → drawer mounts in modal mode with backdrop blur overlay and accessible close button → AC-1
- [ ] Request AI inspection tool → `AgentToolStepBadge` renders with spinner indicator, localized tool registry label, and live elapsed timer ticker → AC-2
- [ ] Dispatch mutating tool call (`tailorResumeSection`) → `AgentToolStepBadge` transitions to `awaiting_approval` and execution timer freezes → AC-2
- [ ] Inspect `HitlApprovalBanner` → structured diff displays human readable `targetLabel`, machine `targetPath`, deterministic `actionTitle`, and before snapshot read from workbench adapter with `<bdi>` isolation → AC-3
- [ ] Click Approve button in `HitlApprovalBanner` → optimistic mutation applies immediately to workbench, API mutation dispatches, and step badge marks completed → AC-3
- [ ] Simulate persistence failure on approval → `WorkbenchAgentAdapter` rollback function triggers immediately, restoring original workbench text with error alert → AC-3
- [ ] Click Reject button in `HitlApprovalBanner` → diff preview closes, workbench remains untouched, and structured refusal delivers to AI stream → AC-3
- [ ] Dispatch `saveMemoryFact` tool call → `MemoryFactPill` renders category badge, lineage metadata, inline edit with non empty validation, and accept button → AC-4
- [ ] Accept memory fact → fact persists to profile, pill displays green saved badge, and tool confirmation returns to model → AC-4
- [ ] Navigate to different resume entity while approval is in flight → approval rejects mutation due to entity mismatch guard → AC-5

## Commands

- [x] `npm test -- src/components/ui/agent-copilot-drawer.test.tsx` → passes with 100% coverage of desktop/mobile modes and RTL slide transforms → AC-1, AC-6
- [x] `npm test -- src/components/ui/agent-tool-step-badge.test.tsx` → passes with 100% coverage of 5 state lifecycle, timer freeze, and directional mirroring → AC-2, AC-6
- [x] `npm test -- src/components/ui/hitl-approval-banner.test.tsx` → passes with 100% coverage of structured diffs, optimistic rollbacks, and screen reader announcements → AC-3, AC-6
- [x] `npm test -- src/components/ui/memory-fact-pill.test.tsx` → passes with 100% coverage of category pills and inline edit validation → AC-4, AC-6
- [x] `npm test -- src/hooks/use-agent-chat.test.ts` → passes with 100% coverage of multi tool queues, navigation entity guards, and local storage caching → AC-3, AC-5, AC-6
- [x] `npm run typecheck` → TypeScript compilation passes with zero type errors → AC-5, AC-6
- [x] `npx eslint src/hooks/use-agent-chat.ts src/components/ui/agent* src/components/ui/hitl* src/components/ui/memory* src/app/api/agent/route.ts` → passes clean with zero lint errors → AC-6
- [x] `npm run build` → Next.js production build succeeds with `/api/agent` route registered → AC-5

## Acceptance-criteria coverage

- AC-1: covered by UI steps 1-3, command 1
- AC-2: covered by UI steps 4-5, command 2
- AC-3: covered by UI steps 6-9, commands 3, 5
- AC-4: covered by UI steps 10-11, command 4
- AC-5: covered by UI step 12, commands 5, 6, 8
- AC-6: covered by commands 1-8
