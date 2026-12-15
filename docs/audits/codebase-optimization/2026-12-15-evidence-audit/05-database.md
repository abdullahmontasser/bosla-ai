# Database

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

Schema inspection found relational foreign keys, user/profile indexes, per-user application uniqueness, cascades, and JSON snapshots. Relation includes avoid obvious per-row repository fetching in the inspected list loaders. No database timing, cardinality data, plans or concurrency experiments were executed.

OPT-007 demonstrates that independent foreign keys do not enforce equal tenant ownership across related rows. OPT-003 covers the parsed-resume transaction lifecycle. These are integrity findings rather than claims of measured database slowness.

Potential investigation: default profile creation uses lookup/create paths while Profile has a nonunique (userId,language) index. Multiple profiles are a feature, so adding a blanket unique pair would change the contract. Review a partial default constraint only after defining the intended default invariant. No task is created from this alone.

## OPT-004: Job posting deduplication is not atomic

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | M      | High            | Required              |

**Domain:** Database.

**Evidence references**

- `src/lib/db/job-postings.ts:102-139` (upsertJobPosting).
- `prisma/schema.prisma:288-305` (JobPosting).

**Observed:** upsertJobPosting performs case-insensitive findFirst followed by create when absent. The model has no corresponding owner/title/company unique key. Two concurrent tailor requests can both create a posting.

**Applicable rule:** src/app/api/tailor/route.ts:82 explicitly promises deduplication by user, title and company.

**Why it matters:** The read/create sequence does not enforce its named deduplication invariant.

**Impact:** Duplicate roles, split resume history and inconsistent tracker identity; no measured query latency claim.

**Recommendation:** First decide whether same company/role represents one posting or separate vacancies. If one, persist a normalized deduplication key with an owner-scoped unique constraint and atomic upsert. If vacancies differ, use a true posting identity instead.

**Expected benefit:** Deterministic identity and fewer race-related duplicates.

**Validation / acceptance**

- Concurrent same-key requests yield one posting; different users remain independent; distinct vacancy behavior approved before migration.

## OPT-011: Interview prep stale-save validation is a non-atomic read then write

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | M      | Medium          | Required              |

**Domain:** Database.

**Evidence references**

- `src/app/actions/interview-prep-actions.ts:196-235` (saveInterviewPrepAction).
- `src/app/actions/agent-actions.ts:96-111` (updateAgentResumeSummary comparison pattern).

**Observed:** saveInterviewPrepAction reads the stored JSON timestamp, compares it in application code, then updates by resume ID only. Two concurrent calls can both read the same revision and pass. The adjacent agent summary action demonstrates an updatedAt-conditioned updateMany pattern.

**Applicable rule:** The save action explicitly promises stale saves return 409; spec 0016 draft version safety.

**Why it matters:** Checking before writing does not ensure the checked version is still current when the write occurs. The transaction-free update has no compare-and-swap predicate.

**Impact:** Concurrent tabs or requests can silently overwrite each other despite the stale-save contract. This is separate from the client response overwrite in OPT-002.

**Recommendation:** Use a server-owned revision and one atomic conditional write scoped by owner, ID and expected revision. Return 409 if no row matches. Do not use a client timestamp as the sole version authority.

**Expected benefit:** Reliable conflict detection and simpler save invariants.

**Validation / acceptance**

- Race two saves against the same revision in a disposable database; exactly one succeeds and the other gets 409; retry after refresh succeeds.
