# AI engineering

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

The provider factory centralizes SDK creation; provider keys are encrypted with AES-GCM, masked in client configuration results, and decrypted on the server. Resume extraction uses structured output. Agent read tools scope queries by owner; mutation tools omit server execute functions and go through candidate approvals and authenticated actions. The summary adapter rolls back failed persistence and the summary action uses an updatedAt-conditioned write. These are controls to preserve.

The agent client has automatic continuation for completed tool calls. Consequently, the SDK default of one server step does not independently prove a broken inspect-then-propose flow. No such finding was created. A full continuation/evaluation trace remains open.

Prompt grounding text is intended behavior, not a factual verifier. Tailoring uses delimiter parsing and position-based bullet assignment, while structured extraction/interview/outreach paths use schemas. Fix provenance before optimizing prompts for tokens. A schema proves output shape, not that claimed accomplishments were in the candidate source.

Open investigations: coherent tool-history pruning, oversized context from raw source text, cancellation/finalization races, and output factuality across providers. No live AI calls, provider retries/cost measurements or eval benchmark was run. Static question generation in suggestInterviewQuestions is deterministic and should not be replaced with an unnecessary model call.

## OPT-005: Production resume drafts silently synthesize candidate facts

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | M      | High            | Required              |

**Domain:** AI engineering.

**Evidence references**

- `src/hooks/tailor/useTailorStream.ts:19-42` (useTailorStream).
- `src/hooks/tailor/useTailorEditor.ts:5-28` (useTailorEditor).
- `src/hooks/tailor/useTailorSkills.ts:13-19` (useTailorSkills).
- `src/hooks/tailor/pdfDocument.ts:24-43` (pdfDocument).
- `src/hooks/tailor/useTailorPdfConfig.ts:53-69` (handleDownloadPdf).
- `src/app/actions/tailor.ts:230-234` (getTailorStudioInitialData experience projection).
- `src/app/actions/profile-ai.ts:73-80` (project fallback).
- `src/app/actions/profile-ai.ts:131-135` (summary fallback).
- `src/app/actions/profile-ai.ts:196-201` (experience fallback).
- `src/hooks/tailor/useTailorOutreach.ts:25-49` (outreach factual fallback).

**Observed:** Absent profile fields trigger hardcoded summary, achievement metrics, skills, contact/location and employment dates. These are state values, not input placeholders. pdfDocument serializes those values and useTailorPdfConfig submits them for export. The audit-only probe confirms a missing employment date becomes 2021. The server initial-data projection also omits experience dates/current status, so the PDF fallback is reachable even for a profile whose database experience has real dates. Full-site follow-up also found generic unsupported claims in profile-ai fallback descriptions/summaries/bullets and outreach templates. These return success even without a model result. They are additional instances of this same grounding defect, not new duplicate findings.

**Applicable rule:** docs/architecture/overview.md:84-86 and src/lib/ai/tailor-prompt.ts:85-86 require grounded candidate facts.

**Why it matters:** Missing real data is indistinguishable from factual resume content. The behavior applies outside an explicitly selected sample flow.

**Impact:** A job seeker can export an inaccurate resume, including invented work history or skills. This undermines the main product promise.

**Recommendation:** Represent missing facts as empty/unknown values. Keep examples behind the explicit sample action and visibly label them. Gate export for fields that truly require confirmation; preserve valid empty sections.

**Expected benefit:** Grounded resume output and fewer hidden fallback branches.

**Validation / acceptance**

- Empty/new profile must never serialize synthetic achievements, dates, contact values or skills; explicit sample mode remains available; verify EN/AR PDF payloads.

## OPT-006: Tailoring loses per-employer bullet provenance

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | L      | High            | Required              |

**Domain:** AI engineering.

**Evidence references**

- `src/lib/ai/tailor-prompt.ts:237-263` (createTailoredSnapshot).
- `src/hooks/tailor/pdfDocument.ts:35-61` (experiencesPayload).
- `src/hooks/tailor/useTailorStream.ts:14-14` (parseTailoredStream).

**Observed:** The model returns a flat bullet list. Snapshot creation slices it according to each original experience bullet count, without experience IDs or count validation. The PDF payload instead assigns the entire flat list to the first employer and keeps original bullets for subsequent employers. Both differences were reproduced with synthetic in-memory probes.

**Applicable rule:** Grounding and behavior-preserving resume snapshot/export contracts; spec 0005 and 0007.

**Why it matters:** Attribution is inferred from positions rather than carried through the pipeline. Generated counts/reordering can move achievements across companies, and screen, snapshot and PDF can disagree.

**Impact:** Misattributed employment accomplishments and inconsistent saved/exported resumes.

**Recommendation:** Use a canonical resume draft containing stable experience IDs and per-experience bullets from structured output through editor, persistence and PDF. Validate IDs against the owned source profile. Keep partial streaming display separate from the completed validated draft.

**Expected benefit:** One explicit mapping and reliable provenance across every output.

**Validation / acceptance**

- Two employers with distinct markers; variable generated counts; missing/unknown IDs; exported PDF payload must match approved saved draft by employer.

## OPT-010: Agent history is message-count bounded but not content bounded

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | M      | Medium          | Optional              |

**Domain:** AI engineering.

**Evidence references**

- `src/lib/validations/agent.ts:51-63` (AgentRequestSchema).
- `src/app/api/agent/route.ts:42-66` (request parsing).
- `src/app/api/agent/route.ts:86-108` (history trim and streamText).

**Observed:** Up to 200 loose messages are accepted. Each parts array and its nested text/tool payload are unbounded. Only after req.json and schema validation does the route retain 20 messages. The stream call sets no output-token budget.

**Applicable rule:** Audit objective: predictable AI context/cost and validation at untrusted boundaries.

**Why it matters:** Counting messages does not cap bytes or model input; one large message or tool result can dominate conversion and provider context. maxDuration=30 is a duration declaration, not a request/token-size bound.

**Impact:** Avoidable provider context errors and variable memory/token consumption. No incurred cost or latency measurement was made.

**Recommendation:** Validate supported message part shapes and byte/text limits; enforce a whole-request budget before conversion; construct a coherent history within an explicit model-context budget and configure output limits per task.

**Expected benefit:** Predictable request sizes and clearer error handling without changing approved tool permissions.

**Validation / acceptance**

- Oversized text/tool result rejected before model call; valid tool call/result pairs survive truncation; boundary sizes documented and tested.
