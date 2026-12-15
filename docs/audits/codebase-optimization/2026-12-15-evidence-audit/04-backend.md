# Backend and APIs

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

Positive controls observed: session checks at inspected API/action boundaries, Zod payload validation, explicit profile lookup by owner in the tailor route, and owner checks before resume PDF access. Prisma is imported through the singleton. Parsing verifies content format and extracts in memory; the parser has an explicit 60-second AI timeout.

The highest priority backend issue is OPT-007 in the security report; authentication alone does not prove related entities belong to that user. The interview-prep optimistic concurrency defect is OPT-011 in the database report.

Potential future investigation: provider decryption is awaited outside some action/route catches, so configuration failures may bypass typed error returns. Resume parsing buffers before checking actual buffer length; transport/action limits provide a separate outer bound. Follow-up traced PDF POST input-to-render mapping: it trusts request fields/types and lacks schema limits; resulting malformed-input/resource behavior remains an investigation, not a new measured DoS finding. These are coverage notes, not confirmed additional backlog items.

Deterministic work should remain deterministic: ownership, replay prevention, date/identity mapping and revision checks must not be delegated to an LLM. Existing ATS rules and fallback skill classification demonstrate this separation.

## OPT-003: Resume import commits can be replayed after being applied

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | M      | Medium          | Required              |

**Domain:** Backend.

**Evidence references**

- `src/app/actions/resume-actions.ts:323-335` (commitParsedResumeAction).
- `src/app/actions/resume-actions.ts:389-428` (experience append).
- `src/app/actions/resume-actions.ts:546-556` (APPLIED status update).

**Observed:** The action verifies record ownership but never requires an eligible status. It applies append/replace operations and unconditionally marks the same parsed ID APPLIED at the end. UI locking in useResumeImport only prevents duplicate requests within that mounted session.

**Applicable rule:** docs/specs/0006-resume-parsing-and-ingestion/index.md: reviewed atomic import; parsed resume lifecycle.

**Why it matters:** A repeated successful request or concurrent delivery can append the same experiences/projects again or reapply replace data.

**Impact:** Duplicate profile history or overwriting later profile edits after a retry.

**Recommendation:** Claim the eligible parsed record atomically in the transaction and define replay semantics tied to target profile and reviewed payload. Return the prior result for the same applied intent, or reject repeat application explicitly.

**Expected benefit:** Safe retries and an explicit import lifecycle.

**Validation / acceptance**

- Replay an append commit with the same parsed ID and assert one application; race two deliveries; failed transaction must leave the intent retryable.
