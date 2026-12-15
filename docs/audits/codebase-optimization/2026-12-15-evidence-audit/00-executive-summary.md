# Bosla AI full-site optimization audit

**Status:** complete as a static-first audit with a full-site follow-up requested by the owner. No application source, project memory, dependencies or pre-existing Git changes were modified. The follow-up adds **11 confirmed findings** and broadens the evidence for OPT-005. Total: **26 Confirmed findings**, with **P0: 2, P1: 11, P2: 12, P3: 1**. Confidence: **High 25, Medium 1**.

## Scope and health

The repository has a coherent modular monolith, bilingual layout contracts, shared primitives, encrypted BYOK credentials and substantial colocated tests. The new review spans public/locale entry points, login/signup/reset/verification, profile CRUD/import/reordering/avatar/health, studio/history/scoring/outreach/PDF, tracker/scheduling/details, career prep/rehearsal/print, provider settings and the design-system showcase. Trust boundaries, identity and async state authority deserve attention before broad structural refactoring.

Inventory remains **500 source-like files / 79,461 lines** (369 production / 56,818 lines; 131 test files / 22,643 lines), plus two dictionary JSON files / 844 lines. Project memory: **81 Markdown documents / 702,803 UTF-8 bytes**, with 21 spec directories. **171 source-like files** now have targeted semantic review records; all 500 have mechanical coverage. The 74 production TSX files over 120 lines remain a raw policy inventory, not 74 automatic refactor tasks.

Full-site means every main user journey and page entry category is represented, not that every file/branch was inspected or every screen rendered. coverage.json and 16-full-site-follow-up.md state the actual boundaries. No Bosla instance was found listening on the expected local development ports; no browser/dev server was started, avoiding out-of-scope generated outputs and memory updates.

## Highest-priority confirmed findings

| ID                | Priority | Consequence                                                                                                                                                                                                                                  |
| ----------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OPT-016           | P0       | Production without configured mail returns a usable reset URL to the unauthenticated requester, enabling conditional account takeover. Synthetic production-mode probe confirmed the capability; actual deployment configuration is unknown. |
| OPT-007           | P0       | Application creation accepts foreign relation IDs, exposing included fields and an indirect foreign-posting edit path. Known IDs are required.                                                                                               |
| OPT-019           | P1       | Server accepts active SVG avatars and serves the markup as same-origin SVG. Accepted active content/response reproduced; direct browser script execution and deployed CSP remain untested.                                                   |
| OPT-005 / OPT-006 | P1       | Synthetic candidate facts and lost per-employer provenance can produce inaccurate saved/exported resumes. Follow-up also traced profile AI/outreach fallbacks.                                                                               |
| OPT-018           | P1       | Studio ATS scoring floors results at 68 and accept-all forces 98 while adding unverified skills. Real-hook synthetic probe reproduced both values.                                                                                           |

Other significant correctness issues: reset-token concurrent reuse (OPT-017), interview time shifting on no-op save in non-UTC zones (OPT-021), old autosave responses (OPT-002), non-atomic stale-save checks (OPT-011), import replay (OPT-003), credentials limiter bypass (OPT-009) and Ollama egress policy gaps (OPT-008).

## Practical review batches

Review the two P0 boundaries first. Follow with active-upload isolation and token claims, then canonical candidate truth/scoring/provenance and interview scheduling. Tracker linked-resume selection, operation-scoped rollback, provider active state, reorder errors, modal focus and Arabic outreach now have concrete backlog entries (OPT-020, OPT-022 through OPT-026).

Quick independent improvements: fail-closed production reset previews (S), timezone round-trip correction (S), provider activation state (S), checked reorder results (S), living-doc reconciliation (OPT-014) and semantic token aliases (OPT-013). Each still needs its acceptance tests. Higher-risk decisions remain canonical resume schema/history compatibility, atomic save revisions, posting identity and deployment-owned hosted/local egress policy. No framework or workflow migration is recommended.

Context proposals remain preservation-first: approximately 280-490 English-like tokens from duplicate nested context; conditional scope/blueprint excerpt loading could avoid roughly 6.3k-8.3k and 8.6k-11.5k tokens in tasks currently loading whole files. These use 4-5 characters/token, not actual tokenization. Keep specifications and history intact.

## Validation and limitations

- **Full Vitest suite passed: 131 files / 956 tests**, 33.94 seconds reported. One JSDOM navigation-not-implemented diagnostic appeared; it did not fail the suite and does not provide real navigation evidence. Original targeted run also passed (12 files / 93 tests).
- TypeScript passed with incremental writes disabled; final ESLint/format results are recorded in final-verification.json. Earlier audit-helper lint errors were corrected only inside audit artifacts.
- Synthetic probes reproduce reset-capability disclosure, concurrent unconditional token writes, active avatar MIME/body, score constants, Arabic outreach language and exact Cairo datetime round-trip expressions. No real accounts, tokens, mail, provider calls or database writes were used.
- Host **Node v23.11.0** remains outside manifest **>=24.15.0 <25**. Reproduce critical checks on the supported runtime.
- No production build, deployed browser/keyboard/visual QA, real DB concurrency, live security exploitation, provider evaluation, dependency advisory freshness or performance benchmark was run. No latency/cost improvement or complete security certification is claimed.
- final-verification.json compares all 822 baseline file hashes, source evidence ranges, JSONL, primary reports and the consolidated backlog. Existing source and memory remain unchanged.

Start with **15-strong-model-review.md**. See **14-prioritized-backlog.md** and **16-full-site-follow-up.md** for current review order and expanded journey coverage. No implementation was performed.
