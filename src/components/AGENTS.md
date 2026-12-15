# Components Context (src/components)

Foundational UI components, layout primitives, and theme controls for Bosla AI.

## Architecture

- **3-Tier Design Tokens**: Strict 3-tier token system in `src/app/globals.css` wired into Tailwind CSS v4 `@theme inline`:
  - **Tier 1 (Primitive Tokens)**: Raw palette values (`--palette-paper-*`, `--palette-noir-*`, `--palette-forest-*`, `--palette-mint-*`).
  - **Tier 2 (Semantic Tokens)**: Surface and intent abstractions (`--surface-canvas`, `--surface-panel`, `--surface-elevated`, `--surface-sunken`, `--border-hairline`, `--brand-accent`).
  - **Tier 3 (Component Tokens & CVA Variants)**: Component-level variants via CVA and `cn` utility (`Surface`, `SplitWorkbench`, `WorkbenchSection`, `Badge`).
- **Headless Primitives**: Built on Radix UI primitives (`@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-slot`, `@radix-ui/react-direction`).
- **Icons**: Lucide React icons wrapped with `RtlIcon` or `rtl:-scale-x-100` for directional mirroring; symmetrical icons (check, spinner, clock) remain unmirrored.
- **Component Variants**: Class Variance Authority (`cva`) and `cn` utility (`clsx` + `tailwind-merge`).

## Structure

- `src/components/theme-provider.tsx`: Client side next-themes provider.
- `src/components/ui/button.tsx`: Button variants (`default`, `black`, `secondary`, `outline`, `ghost`, `destructive`, `link`) and sizes (`sm`, `default`, `lg`, `icon`).
- `src/components/ui/input.tsx` & `textarea.tsx`: Form inputs with start aligned text.
- `src/components/ui/card.tsx`: Compound card primitives (`Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`).
- `src/components/ui/badge.tsx`: Compact status chips with 2px radius.
- `src/components/ui/dialog.tsx`: Accessible modal dialogs with native flex gap (`sm:gap-2`).
- `src/components/ui/dropdown-menu.tsx`: Accessible dropdown menus.
- `src/components/ui/language-switcher.tsx`: Locale selector dropdown preserving search queries and hash fragments.
- `src/components/ui/theme-switcher.tsx`: Dark, light, and system theme selector with zero unstyled flash.
- `src/components/ui/rtl-icon.tsx`: SVG wrapper applying `rtl:rotate-180` to directional icons.
- `src/components/ui/surface.tsx`: Surface elevation compound primitive (canvas, panel, elevated, sunken) with hairline borders and Radix Slot delegation.
- `src/components/ui/workbench-section.tsx`: Editorial workbench container (Root, Header, Title, Actions, Content) with 1px hairlines and linked ARIA IDs.
- `src/components/ui/split-workbench.tsx`: Dual pane layout primitive (Root, Sidebar, Main, Toggle) with independent desktop and mobile states, responsive CSS rendering, and RTL drawer keyframes.
- `src/components/ui/agent-copilot-drawer.tsx`: Compound agent drawer (Root, Trigger, Content, Header, Title, Body, Footer) with responsive non-modal desktop and modal mobile drawer modes.
- `src/components/ui/agent-tool-step-badge.tsx`: 5-state lifecycle tool execution badge with frozen elapsed execution timer and selective horizontal RTL mirroring.
- `src/components/ui/hitl-approval-banner.tsx`: Structured human-in-the-loop diff banner with ground-truth snapshot comparison, optimistic mutations, and `<bdi>` isolation.
- `src/components/ui/memory-fact-pill.tsx`: Extracted career memory fact chip with category indicators, inline edit validation, and accept/dismiss triage.
- Copilot workbench integrations use adapters in `src/hooks/agent/` and authenticated actions in `src/app/actions/agent-actions.ts` for approved writes.
- `src/components/ats/`: ATS match score card, category subscores, skills gap badges, Google XYZ bullet list, and PDF export button.
- `src/components/outreach/`: Cold outreach message cards, connection note editor with character counters, and one click copy.
- `src/components/interview-prep/`: STAR response cards and interviewer questions list, the editing surfaces of the dedicated career prep hub.
- `src/components/tracker/`: Kanban board columns, cards with ATS badges, slide over details drawer, filter toolbar, and quick add modal.
- `src/components/landing/`: public landing sections, GSAP motion, bilingual copy, and sample workflow data.
- `src/components/auth/`: Sign in and sign up cards, forgot password, reset password, email verification card, and copy.
- `src/components/workspace/`: Shared header, workspace navigation, mobile drawer, and session aware account menu.
- `src/components/profile/`: Dedicated candidate profile hub, avatar crop modal, and identity, education, experience, skills, and projects cards.
- `src/components/health/`: Base resume health score card, category meters, issue cards with severity badges, undo toast notification, and AI rewrite modal.
- `src/components/tailor/`: Streamlined tailor studio, live AI response stream, candidate headline badge, missing profile alert banner, collapsible lazy loaded outreach accordion, and unified action bar.

## 6 Clean-Code UI Refactor Rules

1. **120-Line Single Responsibility Rule**: Any `.tsx` component exceeding 120 lines must be split immediately into a Layout Shell, a Presentational Leaf, or a dedicated Custom Hook.
2. **Logic Isolation in Custom Hooks**: Never embed `fetch` calls, stream parsing, or business calculations directly in JSX components; encapsulate in custom hooks under `src/hooks/` or `src/features/*/hooks/`.
3. **Zero Nested Card Soup**: Never place `<Card>` inside `<Card>`. Use 1px editorial hairline dividers (`border-border-hairline`, `divide-border-hairline`) and compound containers (`SplitWorkbench`, `Surface`).
4. **Compound Component Architecture**: Complex components must use the Radix-inspired compound component pattern (`Root`, `Header`, `Title`, `Body`, `Footer`) instead of bloated multi-prop APIs.
5. **Strict RTL/LTR Logical Properties Parity**: Never write physical properties (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`). All spacing, positioning, and borders must strictly use CSS Logical Properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `border-s-*`, `start-*`, `end-*`, `text-start`).
6. **Agentic UI Primitives Integration**: All agent interactions must leverage the 4 shared foundation primitives (`AgentCopilotDrawer`, `AgentToolStepBadge`, `HitlApprovalBanner`, `MemoryFactPill`) connected to `useAgentChat`.

## Rules & Constraints

- Always use logical CSS utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`). Never write physical `ml-`, `mr-`, `pl-`, `pr-`, `left-`, or `right-`.
- Preserve keyboard focus rings (`focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`).
- Directional icons must use `RtlIcon` or `rtl:rotate-180` / `rtl:-scale-x-100`. Symmetric icons (magnifying glass, checkmark, clock) must remain unrotated.
- Animated heading line reveals must use the `line-mask` utility (overflow clip with an extended clip margin), never a bare `overflow-hidden`, so Arabic hamza and tashkeel are not cut off.
- Unit tests are colocated beside the components they cover as `*.test.tsx` files.

## Specs

- [0003. Design System and Bilingual UI Foundation](../../docs/specs/0003-design-system-and-bilingual-ui/index.md)
- [0007. ATS resume engine and PDF export](../../docs/specs/0007-ats-resume-engine-pdf-export/index.md)
- [0008. Career outreach and interview prep](../../docs/specs/0008-career-outreach-and-interview-prep/index.md)
- [0009. Job application kanban tracker](../../docs/specs/0009-job-application-kanban-tracker/index.md)
- [0010. Public showcase and landing page](../../docs/specs/0010-public-showcase-and-landing-page/index.md)
- [0011. Account access and workspace shell](../../docs/specs/0011-account-access-and-workspace-shell/index.md)
- [0012. Palette unification and landing refinement](../../docs/specs/0012-palette-unification-and-landing-refinement/index.md)
- [0013. Candidate profile and photo management](../../docs/specs/0013-candidate-profile-and-photo-management/index.md)
- [0014. Base resume health audit and improvement](../../docs/specs/0014-base-resume-health-audit/index.md)
- [0015. Streamlined tailor studio and outreach](../../docs/specs/0015-streamlined-tailor-studio-and-outreach/index.md)
- [0017. Three tier tokens and editorial layout primitives](../../docs/specs/0017-three-tier-tokens-and-editorial-primitives/index.md)
- [0018. Agentic UI foundation and tool calling](../../docs/specs/0018-agentic-ui-foundation-and-tool-calling/index.md)

## Quality Assurance & Visual QA

- Multi viewport screenshots (desktop, tablet, mobile) and RTL parity are captured via `scripts/visual-qa.sh` into `scratch/qa/`.
- All landing components must avoid generic AI tropes and adhere to the award level guidelines in `design.md`.
