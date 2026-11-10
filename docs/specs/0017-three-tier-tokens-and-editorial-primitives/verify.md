# Verify: 3 tier tokens and editorial layout primitives · spec 0017 · updated 2026-11-10

_Steps derived from spec 0017 acceptance criteria and value sourcing table. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual

- [x] Inspect `:root` and `.dark` variables in browser DevTools on `/en/design-system` → verify `--surface-*`, `--border-*`, and `--workbench-*` resolve to theme variables without hardcoded hex values → AC-1
- [x] Render `Surface` in all 4 variants (`canvas`, `panel`, `elevated`, `sunken`) → verify background tokens match semantic palette and elevated applies subtle shadow → AC-2
- [x] Render `Surface` with `border="start"` and `border="end"` in LTR and RTL → verify border renders on physical left/right respectively according to document direction → AC-2, AC-5
- [x] Render `SplitWorkbench` on desktop viewport (>= 1024px) → verify dual pane renders statically with start sidebar and fluid main workspace without hydration errors → AC-3
- [x] Click `SplitWorkbenchToggle` on desktop → verify desktop sidebar smoothly collapses to `w-0 opacity-0` with transition and `aria-expanded` updates to `false` → AC-3
- [x] Switch viewport to mobile (< 1024px) and trigger `SplitWorkbenchToggle` → verify mobile Sheet drawer slides in from logical start with direction-aware keyframes and backdrop overlay → AC-3, AC-5
- [x] Switch document direction to `dir="rtl"` in Arabic and open mobile drawer → verify drawer slides in from the right edge with logical start alignment without physical translation glitches → AC-3, AC-5
- [x] Render `WorkbenchSection` with `Header`, `Title`, `Actions`, and `Content` → verify title ID is automatically bound to section `aria-labelledby` and actions align to logical end with `ms-auto` → AC-4, AC-5
- [x] Render `WorkbenchSectionContent` with `divided={true}` → verify 1px hairline divider divides direct child nodes without card soup wrappers → AC-4

## Commands

- [x] `npm run typecheck` → passes with 0 TypeScript errors → AC-1, AC-2, AC-3, AC-4, AC-5
- [x] `npx vitest run src/components/ui/surface.test.tsx src/components/ui/workbench-section.test.tsx src/components/ui/split-workbench.test.tsx` → 19/19 tests pass verifying roles, ARIA attributes, keyboard/click handlers, and RTL mirroring → AC-6
- [x] `npm run test` → all 111 test files and 875 unit tests pass cleanly across whole workspace → AC-6
- [x] `npm run lint` → passes cleanly with 0 errors across all UI primitives → AC-5
- [x] `npm run format:check` → passes with all files adhering to Prettier rules → AC-1, AC-5
- [x] `npm run build` → production Next.js build succeeds generating all 52 static/dynamic routes with zero SSR context errors → AC-3

## Acceptance-criteria coverage

- AC-1 (Three tier tokens in globals.css and Tailwind v4 @theme inline) covered by DevTools verification, globals.css check, and unit tests.
- AC-2 (Surface compound primitive with 4 variants, hairline borders, and asChild slot) covered by `src/components/ui/surface.test.tsx` and manual specimen checks.
- AC-3 (SplitWorkbench responsive dual pane layout with separate desktop/mobile states and mobile Sheet) covered by `src/components/ui/split-workbench.test.tsx` and desktop/mobile viewport checks.
- AC-4 (WorkbenchSection compound container with 1px hairlines and auto-generated ARIA IDs) covered by `src/components/ui/workbench-section.test.tsx`.
- AC-5 (Zero physical direction utilities, 100% logical CSS properties and RTL directional mirroring) covered by vitest RTL tests, lint check, and drawer keyframe inspection.
- AC-6 (Colocated Vitest component suites for accessibility, keyboard controls, ARIA attributes, and RTL mirroring) covered by test run of 3 new test suites and full 111-file regression suite.
