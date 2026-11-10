# 0017. Three tier tokens and editorial layout primitives

**Date**: 2026-11-10
**Status**: Accepted

## Summary

This specification establishes a three tier token system and a suite of editorial layout primitives for Bosla AI. We replace raw hex values and nested card borders with semantic custom variables, tonal surfaces, and clean one pixel hairlines. The new layout primitives (SplitWorkbench, Surface, and WorkbenchSection) wrap Radix UI headless components, delivering symmetrical right to left and left to right mirroring, smooth mobile drawer adaptation, and strict logical styling across all studio surfaces.

## Requirements

**User stories**:

- As a developer, I want a structured three tier token hierarchy in globals.css so that I can style surfaces consistently without hardcoding hex values or guessing border colors.
- As a candidate using the tailor studio or career prep hub, I want a calm editorial layout with crisp one pixel hairlines and balanced surfaces so that complex career workflows feel focused rather than cluttered.
- As an Arabic or English user, I want split workspaces and collapsible panels to mirror seamlessly across language directions without broken alignments or reversed icons.

**Acceptance criteria**:

- **AC-1**: Tier 1 primitive colors, Tier 2 semantic surfaces and text tokens, and Tier 3 workbench variables are declared in `src/app/globals.css` under `:root` and `.dark`, and registered in `@theme inline` with zero raw hex color classes in new primitives.
- **AC-2**: The `Surface` compound primitive renders with four elevation variants (`canvas`, `panel`, `elevated`, `sunken`), configurable hairline borders on logical axes, and default slot support via Radix `Slot` (`asChild`).
- **AC-3**: The `SplitWorkbench` compound layout primitive (`Root`, `Sidebar`, `Main`, `Toggle`) provides responsive dual pane layouts with configurable logical placement (`sidebarPosition="start" | "end"`), separate desktop and mobile open states, zero SSR hydration mismatch, and an accessible mobile Sheet drawer.
- **AC-4**: The `WorkbenchSection` compound container (`Root`, `Header`, `Title`, `Actions`, `Content`) renders section titles, optional actions, and clean one pixel hairline dividers, eliminating nested card wrappers.
- **AC-5**: All layout primitives use one hundred percent logical CSS utilities (`ms-`, `me-`, `ps-`, `pe-`, `border-s-`, `border-e-`), leaving zero physical direction utilities, with directional toggle icons mirrored via `RtlIcon` and mobile drawer slide directions respecting `[dir="rtl"]`.
- **AC-6**: Vitest component suites colocated with primitives (`surface.test.tsx`, `split-workbench.test.tsx`, `workbench-section.test.tsx`) pass with full coverage for accessibility roles, keyboard interactions, ARIA attributes, and language direction mirroring.

## Decision

**Chosen option**: Option 1: Three tier CSS custom properties with Radix UI compound primitives and tonal surfaces.

We will build the token hierarchy directly in `src/app/globals.css` using CSS custom properties registered in Tailwind CSS v4 `@theme inline`. We will build `SplitWorkbench`, `Surface`, and `WorkbenchSection` as accessible compound components using Radix UI headless primitives and class variance authority, replacing nested cards with one pixel hairline dividers.

**Implementation skills**: `arabic-rtl-best-practices` (`almubarmij/arabic-ai-skills`, `.agents/skills/arabic-rtl-best-practices/`) · `tailwind-4-docs` (`lombiq/tailwind-agent-skills`, `.agents/skills/tailwind-4-docs/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `impeccable` (`almubarmij/impeccable`, `.agents/skills/impeccable/`)

## Rationale

Reasoning and options: see [rationale.md](rationale.md).

## Feature design

### 1. Three tier token dictionary (`globals.css`)

The token system establishes three distinct tiers respecting Bosla AI brand colors:

```css
:root {
  /* Tier 1: Primitives (Bosla warm gallery paper, ink, and deep forest green) */
  --primitive-paper-canvas: #f3f1ea;
  --primitive-paper-panel: #fbfaf5;
  --primitive-paper-elevated: #fffdf8;
  --primitive-paper-sunken: #eae7de;
  --primitive-ink-primary: #0c130f;
  --primitive-ink-secondary: #4c5851;
  --primitive-ink-muted: #66716a;
  --primitive-forest-accent: #0a6b4b;
  --primitive-forest-foreground: #f7fbf8;
  --primitive-border-hairline: rgba(12, 19, 15, 0.12);
  --primitive-border-subtle: rgba(12, 19, 15, 0.06);

  /* Tier 2: Semantic Tokens (Light mode) */
  --surface-canvas: var(--primitive-paper-canvas);
  --surface-panel: var(--primitive-paper-panel);
  --surface-elevated: var(--primitive-paper-elevated);
  --surface-sunken: var(--primitive-paper-sunken);
  --border-hairline: var(--primitive-border-hairline);
  --border-subtle: var(--primitive-border-subtle);
  --text-primary: var(--primitive-ink-primary);
  --text-secondary: var(--primitive-ink-secondary);
  --text-muted: var(--primitive-ink-muted);
  --text-accent: var(--primitive-forest-accent);

  /* Tier 3: Component Scoped Tokens */
  --workbench-sidebar-width: 20rem;
  --workbench-header-height: 3.5rem;
  --workbench-backdrop: rgba(12, 19, 15, 0.4);
}

.dark {
  /* Tier 1: Primitives (Noir, charcoal, and mint signal) */
  --primitive-noir-canvas: #070908;
  --primitive-noir-panel: #0b0f0d;
  --primitive-noir-elevated: #0d1210;
  --primitive-noir-sunken: #0f1411;
  --primitive-noir-ink-primary: #f3f5f1;
  --primitive-noir-ink-secondary: #98a39c;
  --primitive-noir-ink-muted: #87928b;
  --primitive-mint-accent: #45d99a;
  --primitive-mint-foreground: #05110b;
  --primitive-noir-border-hairline: rgba(235, 245, 238, 0.09);
  --primitive-noir-border-subtle: rgba(235, 245, 238, 0.05);

  /* Tier 2: Semantic Tokens (Dark mode) */
  --surface-canvas: var(--primitive-noir-canvas);
  --surface-panel: var(--primitive-noir-panel);
  --surface-elevated: var(--primitive-noir-elevated);
  --surface-sunken: var(--primitive-noir-sunken);
  --border-hairline: var(--primitive-noir-border-hairline);
  --border-subtle: var(--primitive-noir-border-subtle);
  --text-primary: var(--primitive-noir-ink-primary);
  --text-secondary: var(--primitive-noir-ink-secondary);
  --text-muted: var(--primitive-noir-ink-muted);
  --text-accent: var(--primitive-mint-accent);

  /* Tier 3: Component Scoped Tokens */
  --workbench-backdrop: rgba(0, 0, 0, 0.6);
}

@theme inline {
  --color-surface-canvas: var(--surface-canvas);
  --color-surface-panel: var(--surface-panel);
  --color-surface-elevated: var(--surface-elevated);
  --color-surface-sunken: var(--surface-sunken);
  --color-border-hairline: var(--border-hairline);
  --color-border-subtle: var(--border-subtle);
  --color-text-primary: var(--text-primary);
  --color-text-secondary: var(--text-secondary);
  --color-text-muted: var(--text-muted);
  --color-text-accent: var(--text-accent);
  --spacing-workbench-sidebar: var(--workbench-sidebar-width);
}
```

### 2. Component contracts and TypeScript interfaces

```typescript
// Surface Primitive Contracts
export type SurfaceVariant = 'canvas' | 'panel' | 'elevated' | 'sunken'
export type HairlineBorder = 'none' | 'all' | 'start' | 'end' | 'top' | 'bottom' | 'x' | 'y'
export type SurfacePadding = 'none' | 'sm' | 'md' | 'lg'

export interface SurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
  variant?: SurfaceVariant
  border?: HairlineBorder
  padding?: SurfacePadding
}

// SplitWorkbench Primitive Contracts
export type WorkbenchSidebarPosition = 'start' | 'end'

export interface SplitWorkbenchContextValue {
  sidebarId: string
  desktopOpen: boolean
  setDesktopOpen: (open: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
  toggleDesktop: () => void
  toggleMobile: () => void
  sidebarPosition: WorkbenchSidebarPosition
}

export interface SplitWorkbenchProps extends React.HTMLAttributes<HTMLDivElement> {
  sidebarPosition?: WorkbenchSidebarPosition
  defaultDesktopOpen?: boolean
  desktopOpen?: boolean
  onDesktopOpenChange?: (open: boolean) => void
  defaultMobileOpen?: boolean
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

export interface SplitWorkbenchSidebarProps extends React.HTMLAttributes<HTMLElement> {
  width?: string
  collapsible?: boolean
}

export interface SplitWorkbenchMainProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
  as?: 'div' | 'section' | 'main'
}

export interface SplitWorkbenchToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

// WorkbenchSection Primitive Contracts
export interface WorkbenchSectionProps extends React.HTMLAttributes<HTMLElement> {
  asChild?: boolean
}

export interface WorkbenchSectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  sticky?: boolean
}

export interface WorkbenchSectionTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h2' | 'h3' | 'h4' | 'div'
}

export interface WorkbenchSectionActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
}

export interface WorkbenchSectionContentProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
  padding?: SurfacePadding
  divided?: boolean
}
```

### 3. State transitions and SSR hydration architecture

`SplitWorkbench` solves the SSR hydration mismatch by rendering the desktop panel through CSS responsive utilities (`hidden lg:flex`) and deferring the mobile Sheet overlay until after client mount:

```
[Server Render / Initial HTML Paint]
  ├── Desktop container: `hidden lg:flex` (renders statically in HTML, no JS mismatch)
  ├── Mobile trigger: `flex lg:hidden` (renders in header, ready for interaction)
  └── Mobile Sheet: Defer mounting Radix Dialog Portal until post-hydration

[Post Hydration Interaction]
  ├── Desktop Viewport (>= 1024px):
  │     ├── `desktopOpen: true` (default): Sidebar renders at `var(--workbench-sidebar-width)`
  │     └── `desktopOpen: false`: Sidebar transitions to `w-0 overflow-hidden opacity-0`
  └── Mobile Viewport (< 1024px):
        ├── `mobileOpen: false` (default): Sheet closed
        └── `mobileOpen: true`: Radix Dialog Sheet mounts with backdrop overlay
```

### 4. RTL and LTR bidirectional animation keyframes

To prevent the mobile sheet drawer from sliding across the entire screen in Arabic (RTL), drawer keyframes use logical CSS variables:

```css
/* Direction aware slide animations */
[data-slot='workbench-drawer'] {
  --slide-from-x: -100%;
}

[dir='rtl'] [data-slot='workbench-drawer'][data-side='start'],
[dir='ltr'] [data-slot='workbench-drawer'][data-side='end'] {
  --slide-from-x: 100%;
}

@keyframes workbench-drawer-in {
  from {
    transform: translateX(var(--slide-from-x));
  }
  to {
    transform: translateX(0);
  }
}
```

### 5. API surface

| Component Primitive      | Export Name               | Key Props                                                    | Slots / Children      | ARIA & Roles                                 | Errors / Constraints                          |
| ------------------------ | ------------------------- | ------------------------------------------------------------ | --------------------- | -------------------------------------------- | --------------------------------------------- |
| Surface                  | `Surface`                 | `variant`, `border`, `padding`, `asChild`                    | Default slot          | `role="region"` when labelled                | Unsupported variant falls back to `panel`     |
| SplitWorkbench           | `SplitWorkbench`          | `sidebarPosition`, `defaultDesktopOpen`, `defaultMobileOpen` | Compound slots        | Container region                             | Context provider wrapper                      |
| SplitWorkbench.Sidebar   | `SplitWorkbenchSidebar`   | `width`, `collapsible`, `className`                          | Sidebar content       | `id={sidebarId}`, `aside`                    | Border placed on logical end (`border-e`)     |
| SplitWorkbench.Main      | `SplitWorkbenchMain`      | `as`, `asChild`, `className`                                 | Workspace canvas      | Defaults to `div role="region"`              | Avoids duplicate `<main>` landmarks           |
| SplitWorkbench.Toggle    | `SplitWorkbenchToggle`    | `asChild`, `className`                                       | Trigger button        | `aria-expanded`, `aria-controls={sidebarId}` | Sets `data-state` and `data-side`             |
| WorkbenchSection         | `WorkbenchSection`        | `asChild`, `className`                                       | Compound slots        | `section aria-labelledby={titleId}`          | Semantic content grouping                     |
| WorkbenchSection.Header  | `WorkbenchSectionHeader`  | `sticky`, `className`                                        | Header row elements   | `header` container                           | Sticky adds `top-0 z-10 bg-surface-canvas/95` |
| WorkbenchSection.Title   | `WorkbenchSectionTitle`   | `as`, `className`                                            | Heading text          | `id={titleId}`                               | Linked automatically to section               |
| WorkbenchSection.Actions | `WorkbenchSectionActions` | `asChild`, `className`                                       | Action buttons, pills | Action group                                 | Logical end aligned (`ms-auto`)               |
| WorkbenchSection.Content | `WorkbenchSectionContent` | `padding`, `divided`, `className`                            | Section body          | Content container                            | `divided` adds hairline between children      |

### 6. Value sourcing

| Action / Render Target       | Value produced / displayed                                   | Source                                                            |
| ---------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------- |
| Token registration           | CSS variables (`--surface-*`, `--border-*`, `--workbench-*`) | Defined in `src/app/globals.css` `:root` and `.dark`              |
| Surface background           | Background color class                                       | Mapped to `var(--surface-*)` via Tailwind `@theme inline`         |
| Hairline dividers            | Border color and width classes                               | Mapped to `var(--border-hairline)` (`1px solid`) on `Sidebar`     |
| SplitWorkbench layout        | Logical start or end alignment                               | Computed from `sidebarPosition` prop and document `dir` attribute |
| SplitWorkbench mobile drawer | Drawer open or closed state                                  | Managed by `SplitWorkbenchContext` using Radix Dialog state       |
| Toggle button orientation    | Chevron pointing direction                                   | `RtlIcon` wrapper rotating directional Lucide icons in RTL        |
| ARIA link controls           | `sidebarId` and `titleId` strings                            | Generated automatically via `React.useId()` in component context  |

### 7. Key invariants

- Zero physical direction utilities (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`) in primitive definitions or consumer layouts.
- No direct hex color declarations in component styles. All fills and borders must resolve to semantic CSS variables.
- One pixel hairline dividers must live on `SplitWorkbench.Sidebar` (`border-e` when start), so collapsing removes the hairline cleanly.
- `SplitWorkbench.Main` must default to a `div` element with `role="region"`, preventing illegal nested `<main>` landmarks.
- Symmetrical rendering: an Arabic RTL layout must mirror the English LTR layout in spacing, borders, and drawer slides without CSS property overrides.

### 8. Security model

These UI primitives contain no authentication logic or server data fetching. They operate purely as presentational and structural layout primitives in the client and server component tree.

### 9. Configuration required

No new environment variables or external credentials are required for this feature.

### 10. Critical test scenarios

- Happy path: `SplitWorkbench` renders `Sidebar` on the logical start (right in Arabic, left in English) and `Main` in the fluid space, verifies **AC-3**, **AC-5**.
- Component variants: `Surface` renders all four elevation variants and hairline border positions with correct semantic tokens, verifies **AC-1**, **AC-2**.
- Compound grouping: `WorkbenchSection` renders header, title, end aligned actions, and content with hairline separation, verifies **AC-4**.
- SSR hydration safety: `SplitWorkbench` mounts on client without layout shift or React hydration errors, keeping desktop and mobile states independent, verifies **AC-3**.
- Responsive drawer toggle: Triggering `SplitWorkbenchToggle` on a mobile viewport opens the Radix sheet from logical start with correct ARIA attributes and direction aware slide keyframes, verifies **AC-3**, **AC-5**, **AC-6**.
- Directional mirroring: Vitest test confirms that switching direction from LTR to RTL mirrors border classes (`border-e` becomes physical left in RTL) and applies `rtl:rotate-180` to directional icons, verifies **AC-5**, **AC-6**.

## Build plan

The build plan follows the Tracer Bullet approach, establishing the thin vertical thread through tokens, primitives, compound layout, and automated verification before wider slice adoption:

1. [x] Define the three tier token system in `src/app/globals.css` (`--primitive-*`, `--surface-*`, `--text-*`, and `--workbench-*`) and wire into Tailwind CSS v4 `@theme inline`, satisfies **AC-1**.
2. [x] Implement the `Surface` compound primitive in `src/components/ui/surface.tsx` supporting variants, hairline borders, and Radix `Slot` delegation, satisfies **AC-2**, **AC-5**.
3. [x] Implement `WorkbenchSection` compound primitives (`Root`, `Header`, `Title`, `Actions`, `Content`) in `src/components/ui/workbench-section.tsx` with one pixel hairline dividers and auto generated ARIA IDs, satisfies **AC-4**, **AC-5**.
4. [x] Implement `SplitWorkbench` compound layout primitives (`Root`, `Sidebar`, `Main`, `Toggle`) in `src/components/ui/split-workbench.tsx` with separate desktop and mobile states, responsive CSS rendering, and logical drawer keyframes, satisfies **AC-3**, **AC-5**.
5. [x] Write unit test suites in `src/components/ui/surface.test.tsx`, `workbench-section.test.tsx`, and `split-workbench.test.tsx` verifying accessibility, ARIA attributes, keyboard control, and RTL mirroring with `document.documentElement.dir = 'rtl'`, satisfies **AC-6**.

## Consequences

**Positive**:

- Eliminates nested card soup across major studio screens, resulting in cleaner visual hierarchy and reduced DOM complexity.
- Consolidates design tokens into three strict tiers, making theme switching predictable and preventing ad hoc hex values.
- Completely prevents SSR hydration mismatches and duplicate `<main>` landmark accessibility violations.
- Delivers robust bilingual layout mirroring out of the box with zero physical direction hacks.

**Negative / tradeoffs**:

- Existing components using nested `<Card>` patterns must be refactored incrementally in upcoming Slice 9 features to use `Surface` and `WorkbenchSection`.
- Developers must learn the compound slots for `SplitWorkbench` rather than using simple flex containers.

**Neutral**:

- Requires updating `src/components/AGENTS.md` and `design.md` via `/sync` upon completion to document the new primitive contracts.

## Follow-up

- [ ] Refactor `AdaptiveStudioWizard` to adopt `SplitWorkbench` and `Surface` primitives under Feature 21.
- [ ] Refactor `ImportResumeModal` and candidate profile cards to use `WorkbenchSection` under Feature 22.
- [ ] Add interactive specimens for `SplitWorkbench`, `Surface`, and `WorkbenchSection` to `/design-system` under Feature 23.
