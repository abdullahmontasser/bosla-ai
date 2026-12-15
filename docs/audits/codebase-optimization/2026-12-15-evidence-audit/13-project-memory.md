# Project memory

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

JSMastery scope, specifications, architecture history and canonical AGENTS instructions were preserved. Completed specs are not obsolete merely because the feature shipped. The root file links the two nested contexts; the three CLAUDE files point to their sibling AGENTS files. No migration or memory cleanup was performed.

Measured context sizes (characters, not tokenizer output): root AGENTS 4,792; component AGENTS 8,734; agent-hook AGENTS 669; scope 35,354; historical architecture blueprint 49,090. The root/nested relevant combination is modest compared with indiscriminately loading all scope/spec/blueprint material. Skills are separately installed context, not application source; they should continue to load by task.

## Preservation-first context options

- OPT-015 proposes removing 1,400-1,950 characters of duplicated rule/catalog prose from nested component context after owner review. Approximate English token savings: 280-490, using 4-5 characters per token. This is a proposed editing budget, not a measured final diff or exact tokenizer count.
- For a feature task that currently reads the entire scope, loading a 2,000-4,000 character current-feature excerpt instead could avoid 31,354-33,354 characters (roughly 6,271-8,339 English-like tokens). Preserve the full scope for workflow/history and link the excerpt to its source.
- For a task that currently reads the whole blueprint, a 3,000-6,000 character navigation/decision excerpt could avoid 43,090-46,090 characters (roughly 8,618-11,523 English-like tokens). The blueprint remains available as historical context.

The latter two options are conditional loading estimates, not guaranteed automatic savings, additive universal savings or document deletion recommendations. Actual agent auto-loading configuration was not observed. Arabic/code-heavy documents can tokenize differently; no exact tokenizer was available or run. Obtain tokenizer measurements before setting a token budget as a gate.

## Coverage and navigation

Every project document was size/heading/status inventoried, including 21 spec directories. Semantic review focused on current instructions, product/design intent, scope, overview, AI architecture, development runbook and feature acceptance excerpts related to findings. The large blueprint was sampled, not read exhaustively. PRODUCT.md was added as a supplemental root-memory discovery; final total is 81 project Markdown documents / 702,803 UTF-8 bytes. The earlier 80-document checkpoint excluded it and is superseded by this final count.

Keep a short domain-to-spec navigation map and mark living operational summaries separately from historical decisions. Avoid repeating source symbol lists as long prose inventories. Any future edits should follow the existing /architect and /sync ownership rules; this audit does not bypass them.

## OPT-014: Current setup and AI architecture docs disagree with the implementation

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | S      | Low             | Optional              |

**Domain:** Project memory.

**Evidence references**

- `README.md:28-50` (runtime and test overview).
- `docs/guides/development-workflow.md:7-10` (Node prerequisite).
- `docs/architecture/ai-engine-and-prompts.md:60-67` (streaming transport).
- `docs/architecture/ai-engine-and-prompts.md:89-100` (rewrite symbol and rate limits).
- `package.json:83-85` (engines).
- `src/app/api/tailor/route.ts:184-189` (toTextStreamResponse).
- `PRODUCT.md:40-50` (Brand Commitments and Evidence on Hand).
- `design.md:13-21` (current palette and typography).

**Observed:** README/workflow permit Node 20 while the manifest requires >=24.15.0 <25 and .nvmrc selects 24. README says 90 test modules while inventory has 131. AI docs describe SSE for the tailor endpoint, reference rewriteBulletWithAiAction (actual export is generateHealthRewriteAction) and claim minute/hour tailoring quotas absent in the inspected route. PRODUCT.md also specifies a pure-white/cobalt brand and 66 test modules, conflicting with current warm-paper/forest design.md and the inventory.

**Applicable rule:** JSMastery memory remains authoritative for project intent; implementation claims must be verified rather than assumed.

**Why it matters:** Current operating instructions and enforcement claims are stale, unlike preserved historical decisions.

**Impact:** Incorrect setup choices, misleading security assurance and wasted agent navigation.

**Recommendation:** Propose a narrow documentation reconciliation in a future change: align current runbook values and symbols to code; label intended but unenforced controls as such. Keep historical specs/decisions unchanged unless separately ratified. Resolve and label the PRODUCT.md art-direction conflict through owner review, preserving the prior decision history.

**Expected benefit:** More trustworthy onboarding and less repeated source discovery.

**Validation / acceptance**

- Verify runtime engine and supported version; resolve named symbols; map transport/quota claims to executable code; remove hardcoded test counts or derive them.

## OPT-015: Component context repeats global rules alongside a long component inventory

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P3       | Confirmed | Medium     | S      | Low             | Required              |

**Domain:** Project memory.

**Evidence references**

- `AGENTS.md:47-56` (global rules).
- `src/components/AGENTS.md:18-43` (component catalog).
- `src/components/AGENTS.md:45-61` (clean-code and spacing rules).

**Observed:** The nested file repeats the root 120-line, hook separation, compound component, card nesting and logical spacing rules, then repeats logical spacing again in its constraints. Much of the component structure catalog repeats filesystem and source contracts.

**Applicable rule:** Preservation-first context audit; AGENTS.md is canonical and nested context should provide area-specific guidance.

**Why it matters:** An agent working in components must consume repeated rules and a broad catalog before the feature-specific constraint. Catalogs can drift as components change.

**Impact:** Avoidable context and maintenance overhead; not proof that every client automatically loads all docs.

**Recommendation:** Keep root rules as authority; retain nested area-specific accessibility/RTL/agent integration constraints and a short navigation map. Replace duplicate rule text with links after owner review. Preserve all valid specs and architectural history.

**Expected benefit:** Estimated 280-490 English tokens saved per component task under a proposed 1400-1950 character reduction; method and exact size baseline in 13-project-memory.md. No tokenizer was run.

**Validation / acceptance**

- Ensure each unique rule remains reachable; root and nested pointers resolve; owner approves condensed inventory; verify no requirement is dropped.
