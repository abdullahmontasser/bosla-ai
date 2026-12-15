# Design system

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

The repository has real compound primitives, logical layout utilities, light/dark semantic palettes, explicit direction providers and reduced-motion visual QA coverage in the runner. Preserve the design contracts rather than recommending a subjective redesign.

One production physical utility hit was found: centered dialog left-[50%] with negative horizontal translation. It is a literal exception to the rule, but symmetric centering is not itself evidence of a visible RTL bug. Do not mechanically swap it to start-[50%] without checking the translation in both directions.

Raw AuthScreen colors are an intentionally deep forest auth composition described in design.md. Brand SVG colors and user-selectable PDF accent palettes are different from accidental semantic token duplication; they were not all flagged as defects. OPT-013 identifies the actual dual palette authority in globals.css.

Observed bilingual follow-up candidates include English-only labels in studio skills/summary leaves and keyboard behavior of inline click targets. Arabic outreach language was subsequently confirmed as OPT-026. Remaining label/inline-target observations were not assessed with a browser or screen reader. No claim of WCAG compliance, contrast failure, modal focus failure or visual regression is made.

PRODUCT.md still describes cobalt/pure-white art direction while design.md specifies warm paper/forest. This is a project-memory conflict included in OPT-014, requiring owner clarification in a future documentation change rather than choosing a new design during the audit.

## OPT-013: Legacy semantic colors duplicate the primitive token values

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | S      | Medium          | Optional              |

**Domain:** Design system.

**Evidence references**

- `src/app/globals.css:7-28` (primitive and semantic tokens).
- `src/app/globals.css:36-57` (legacy semantic colors).
- `src/app/globals.css:109-130` (dark semantics and legacy colors).

**Observed:** surface-canvas and text-primary use var(--primitive-*) while background, foreground, card and primary repeat raw colors for both themes. Components mix both families, so changing a primitive does not propagate through the older semantic family.

**Applicable rule:** AGENTS.md and src/components/AGENTS.md require the strict three-tier token design system; design.md says the palette is defined once.

**Why it matters:** Equivalent semantic tokens have independent value authorities rather than aliases to the same primitives.

**Impact:** Theme changes can diverge between old and newer surfaces and require edits in multiple places.

**Recommendation:** Retain the public token names and alias legacy semantics to the corresponding primitive/semantic values. Review intentional different landing/auth tones individually; do not replace brand icons or document accent palettes mechanically.

**Expected benefit:** One palette authority with stable component class contracts.

**Validation / acceptance**

- Resolve computed tokens in EN/AR and light/dark; screenshot primary surfaces and verify focus/contrast before and after aliasing.

<!-- FULL-SITE-FOLLOW-UP -->

# Full-site follow-up findings

## OPT-025: Tracker modal drawer has no focus containment or restoration

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | M      | Medium          | Required              |

**Domain:** Design system.

**Evidence references**

- `src/components/tracker/ApplicationDetailsDrawer.tsx:48-82` (drawer open and Escape handling).
- `src/components/tracker/ApplicationDetailsDrawer.tsx:85-98` (drawer content mount).

**Observed:** The drawer uses plain div role=dialog aria-modal=true. Its only open lifecycle is a window Escape listener. It has no focus movement, focus trap, inert background, focus restoration or shared Radix Dialog/Drawer primitive. No surrounding parent focus manager was found in KanbanContainer.

**Applicable rule:** PRODUCT.md: full keyboard operability; src/components/AGENTS.md: accessible shared primitives and preserved focus behavior.

**Why it matters:** ARIA modal semantics do not enforce keyboard modality. Focus can remain on the underlying card and Tab can continue into the board while it is visually blocked.

**Impact:** Keyboard/screen-reader users can operate obscured background controls or have difficulty locating the opened details form.

**Recommendation:** Build this drawer with the existing accessible Dialog/Drawer primitive, preserving its visual layout, logical positioning and Escape behavior. Restore focus to the launching control after close.

**Expected benefit:** Consistent keyboard modality and less bespoke overlay lifecycle code.

**Validation / acceptance**

- In EN/AR: open by keyboard, verify initial focus, Tab/Shift+Tab containment, Escape close and focus restoration; background controls are inaccessible while modal.
