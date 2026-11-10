# 0017. Three tier tokens and editorial layout primitives (Rationale)

**Date**: 2026-11-10

## Context

Bosla AI has grown across nine implementation slices into an end to end career platform with resume tailoring, ATS analytics, job tracking, and interview preparation. Over time, complex screens such as the tailor studio and candidate profile developed deep visual nesting (cards wrapped inside cards, surrounded by multiple borders and shadows). This nested card soup adds unnecessary visual weight and degrades readability on dense screens.

In parallel, developers occasionally introduced raw hex values or ad hoc opacity strings to achieve specific contrast levels. Without a formal three tier hierarchy (separating raw primitive colors, semantic roles, and component variables), maintaining consistent dark mode contrast and theme transitions required auditing individual classes across hundreds of files.

Finally, complex dual pane layouts (such as comparing a job description against a tailored resume bullet) were implemented with custom flex containers. These ad hoc layouts lacked unified mobile drawer behaviors and required manual fixes to mirror correctly in right to left Arabic mode.

To support the UI clean code architecture goals of Slice 9, we need a unified token system and a robust set of editorial layout primitives that eliminate nested cards, enforce logical styling, and guarantee seamless bilingual symmetry.

## Options considered

### Option 1: Three tier CSS custom properties with Radix UI compound primitives and tonal surfaces

Organize design tokens in `src/app/globals.css` into three distinct tiers: Tier 1 primitive palette, Tier 2 semantic surfaces and text roles, and Tier 3 component scoped variables, exposed to Tailwind CSS v4 via `@theme inline`. Build `SplitWorkbench`, `Surface`, and `WorkbenchSection` as accessible compound components backed by Radix UI headless primitives and class variance authority, replacing card shadows with subtle tonal shifts and one pixel hairlines.

**Pros**:

- Strict separation of concerns between raw palette, semantic meaning, and component scope.
- Radix UI primitives guarantee accessible keyboard navigation and ARIA attributes out of the box.
- Compound component structure provides maximum composition flexibility without props drilling.
- Flawless bilingual symmetry through logical CSS properties and native direction awareness.

**Cons**:

- Requires developers to adopt new compound primitives rather than writing bare card containers.
- Existing studio wizards must be refactored incrementally to benefit from the new primitives.

### Option 2: Utility classes and manual component wrappers with standard cards

Define custom Tailwind utility classes (such as `.editorial-hairline` and `.tonal-surface`) in CSS and apply them manually onto existing card components and div containers.

**Pros**:

- Faster immediate setup without creating new component files.
- Minimal disruption to existing component hierarchies.

**Cons**:

- Fails to solve the root problem of nested card soup, as developers continue wrapping cards inside cards.
- Higher risk of style drift and inconsistent mobile responsiveness across different pages.
- Lacks compound slot contracts and accessible drawer states for dual pane workspaces.

### Option 3: Heavy drag to resize split panes library with hardcoded theme classes

Integrate a third party resizable panel library (such as react-resizable-panels) and write custom styling wrappers for dual pane studios.

**Pros**:

- Provides interactive drag to resize functionality between sidebars and main panels.

**Cons**:

- Introduces extra bundle weight and runtime mouse tracking event listeners.
- Complicates bidirectional layout mirroring and mobile drawer integration.
- Solves a non critical luxury feature (dragging borders) while neglecting token architecture and surface clarity.

## Rationale

Option 1 provides the cleanest engineering foundation for the platform. By organizing tokens into three explicit tiers in `src/app/globals.css`, we decouple palette maintenance from feature code. When switching between light warm gallery paper and dark noir mint themes, the semantic and component layers update smoothly without class modifications.

Building `SplitWorkbench`, `Surface`, and `WorkbenchSection` as compound primitives on top of Radix UI establishes an editorial design standard across Bosla AI. Subtle one pixel hairlines and tonal background shifts provide clear visual grouping without the clutter of nested drop shadows. Relying on CSS logical properties and Radix Sheet drawers guarantees that dual pane workspaces adapt gracefully to mobile viewports and mirror symmetrically in Arabic.
