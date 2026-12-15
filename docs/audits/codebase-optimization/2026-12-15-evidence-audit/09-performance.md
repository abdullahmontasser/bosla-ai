# Performance

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

Verified evidence here consists of static operation paths, not wall-clock benchmarks. No numerical latency, throughput, render speed or memory savings are claimed.

Workload-dependent investigations: getApplications includes every card with rawDescription, ATS breakdown and outreach payload; quantify payload growth before splitting list/detail fetching or introducing pagination that would change full-board behavior. streamResume accumulates text and parseTailoredStream reparses the full string on updates; profile long streams before adding incremental state complexity. Health rules run twice during stale audit generation for issue discovery and exclusion scoring; measure it before changing a deterministic engine.

Web/PDF font systems serve different renderers. PDF Fontsource disk paths are real consumers, so removing those packages based only on import statements would be wrong. No blanket memoization, cache layer or bundle-import rewrite is recommended. User/locale scoping must remain part of any future cache key.

## OPT-012: Profile health is independently loaded by multiple owners

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | M      | Medium          | Optional              |

**Domain:** Performance.

**Evidence references**

- `src/app/[lang]/profile/page.tsx:115-131` (initial health and healthSlot).
- `src/components/health/HealthProfileCard.tsx:18-22` (HealthProfileCard).
- `src/components/profile/ProfileHub.tsx:140-186` (reloadHealth).
- `src/components/health/HealthProfileCardClient.tsx:112-134` (handleProfileChange).
- `src/lib/health/queries.ts:482-492` (getResumeHealthForProfile).

**Observed:** The page loads initialHealthView and also renders HealthProfileCard which calls the same loader. ProfileHub calls getProfileHealthAction on first client mount despite receiving initialHealthView. Both ProfileHub and HealthProfileCardClient subscribe to profile-data-updated and each calls the action. The loader reads profile data and enters recalculateAudit transaction even for fresh audits.

**Applicable rule:** Audit objective: avoid unnecessary requests and duplicated orchestration, while retaining freshness.

**Why it matters:** One logical health refresh has multiple independent fetch owners and separate result state. Static call paths demonstrate redundant operations; actual round-trip latency was not measured.

**Impact:** Extra server actions/database reads and a larger race surface on profile changes.

**Recommendation:** Provide one request-scoped initial health load and one client refresh owner for the active profile. Share its validated result with the hub and card. Preserve immediate explicit refresh and stale-state checks; do not add a global cross-user cache.

**Expected benefit:** Fewer duplicate operations and a single freshness model.

**Validation / acceptance**

- Instrument loader/action calls for initial render and one profile update; require one logical refresh; late responses from another language/profile must not replace active state.
