# Frontend and React

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

Server Components are used for route entry points and authentication; client boundaries generally align with interactive workbenches. The recent studio/import extraction has useful keyed session boundaries and dedicated hooks. Preserve those successful patterns.

The responsibility-heavy screens are higher value targets than mechanically dividing the PDF renderer, static copy or composed primitives. First make lifecycle behavior reviewable with focused tests. OPT-005 / OPT-006 cover resume correctness through the frontend. OPT-012 covers duplicated health refresh ownership.

Static signals: 100 production files declare use client; 44 fetch-call lines occur in production TSX. Those are counts of syntax/lines, not proof that each declaration or fetch is unnecessary. A browser profile was not recorded. Remaining auth/tracker/skills/project screens were mechanically ranked; semantic sampling does not establish a defect in every oversized component.

## OPT-001: Large interactive screens mix persistence, orchestration and rendering

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | L      | High            | Required              |

**Domain:** Frontend.

**Evidence references**

- `src/components/profile/ProfileHub.tsx:86-207` (ProfileHub).
- `src/app/[lang]/career-prep/CareerPrepClient.tsx:73-237` (CareerPrepClient).
- `src/components/resume/ResumeReviewWorkbench.tsx:59-220` (ResumeReviewWorkbench).

**Observed:** ProfileHub owns five editable collections, health actions, browser events and fetches. CareerPrepClient owns debounce/save/rollback/generation and a large view. ResumeReviewWorkbench embeds collection mutation handlers. Production TSX files over 120 lines: 74, listed in inventory.json.

**Applicable rule:** AGENTS.md: 120-line UI rule and logic separation; src/components/AGENTS.md: layout shell, presentational leaf, dedicated custom hook.

**Why it matters:** These inspected files require understanding network lifecycle, domain state and JSX together; the evidence is responsibility mixing, not just size.

**Impact:** Riskier changes to profile, ingestion and prep; broad component tests must mock orchestration.

**Recommendation:** Extract domain lifecycle hooks and cohesive section views incrementally. Keep leaf props narrow. Review composed primitive/PDF and static JSX exceptions individually; do not split all 74 mechanically.

**Expected benefit:** Smaller change surfaces and direct lifecycle testing, while preserving bilingual/accessibility contracts.

**Validation / acceptance**

- Keep current component tests; add record switching, delayed responses and failed persistence tests before extraction. Preserve keyboard and RTL behavior.

## OPT-002: Career prep autosave can overwrite edits with an older response

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | M      | High            | Required              |

**Domain:** Frontend.

**Evidence references**

- `src/app/[lang]/career-prep/CareerPrepClient.tsx:136-231` (flushAutosave / triggerDebouncedAutosave).

**Observed:** A save timer sets autosaveTimerRef=null before awaiting saveInterviewPrepAction; every success writes res.data into payload and latestPayloadRef. New edits while that request is pending can schedule another save, then be replaced when the older response resolves. flushAutosave only waits when a timer still exists.

**Applicable rule:** Preserve draft edits and feature contracts; docs/specs/0016-career-prep-star-hub/index.md.

**Why it matters:** Timer presence is treated as the entire save lifecycle, leaving in-flight requests untracked and responses unversioned.

**Impact:** Typed interview answers may disappear or be saved against a stale revision; selecting another job can proceed while a previous save is pending.

**Recommendation:** Use one dedicated autosave hook with dirty generation, in-flight tracking and a serialized save/flush operation. Apply returned metadata only to the matching draft generation and resume.

**Expected benefit:** Reliable edits, one persistence path and fewer repeated status branches.

**Validation / acceptance**

- Use deferred action promises: edit A, start save, edit B, resolve A, assert B survives; select another resume while request is pending; failure preserves dirty draft.

<!-- FULL-SITE-FOLLOW-UP -->

# Full-site follow-up findings

## OPT-018: Studio ATS scores have an artificial floor and a hardcoded verified result

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | M      | High            | Required              |

**Domain:** Frontend.

**Evidence references**

- `src/hooks/tailor/useTailorAts.ts:20-41` (handleAcceptAllAtsFixes / score initialization).
- `src/hooks/tailor/useTailorAts.ts:96-113` (computed score clamp).
- `src/components/tailor/studio/AtsIssues.tsx:30-45` (Accept & Apply All).
- `src/app/actions/ats-engine.ts:117-133` (canonical deterministic scoring).

**Observed:** The studio starts with fallback 84, clamps computed scores to at least 68, and sets 98 on accept-all while appending every skill gap to candidate skills. It also labels those changes verified. A real-hook probe using a synthetic React state adapter reproduced score 68 for empty content and 98 plus an unverified skill after accept-all. A separate server scoring implementation already exists.

**Applicable rule:** PRODUCT.md requires evidence-based real-time ATS scoring and candidate truth; spec 0007 defines deterministic scoring.

**Why it matters:** Displayed confidence is partly a presentation constant and an acceptance event rather than evidence of the resume matching the job. Adding requested skills is not proof the candidate has them. Subsequent recalculation can replace 98 with a different result.

**Impact:** Misleading application-readiness feedback and unearned skills in the draft/PDF. Users cannot reconcile studio versus persisted ATS results.

**Recommendation:** Use one canonical deterministic scorer over the actual draft, with a pending/unknown state where necessary. Approval should apply individually supported edits and recalculate, never set a promised percentage. Require explicit factual confirmation before adding a skill.

**Expected benefit:** Truthful, explainable scores and fewer conflicting scoring authorities.

**Validation / acceptance**

- Empty/mismatched content can score below 68; accepting UI fixes does not force 98; client/persisted scorer parity on EN/AR fixtures; unconfirmed job keywords never become claimed skills.

## OPT-020: Tracker resume links do not select the linked resume

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | M      | Medium          | Optional              |

**Domain:** Frontend.

**Evidence references**

- `src/components/tracker/KanbanCard.tsx:214-223` (linked resume URL).
- `src/components/tracker/ApplicationDetailsDrawer.tsx:291-306` (linked resume navigation).
- `src/app/[lang]/tailor/page.tsx:13-35` (TailorStudioPage search parameters).
- `src/hooks/tailor/useStudioTransport.ts:36-48` (production initial state).

**Observed:** Tracker links include ?resumeId=<linked ID>. TailorStudioPage only consumes resumeLang and requests getTailorStudioInitialData(language), which loads the latest completed resume. Production transport starts IDLE rather than selecting a requested record. No reader of resumeId was found in this page-to-container path.

**Applicable rule:** Tracker links promise navigation to the connected tailored resume, preserving record identity across workbenches.

**Why it matters:** The URL carries selection state that the destination ignores.

**Impact:** Opening a card resume can land on the intake/latest context instead of that application's draft, inviting editing/exporting the wrong resume.

**Recommendation:** Define one supported resume selection parameter, resolve it through an authenticated owner-scoped lookup, and pass the selected snapshot into a record-keyed studio session. Handle missing/unowned IDs explicitly.

**Expected benefit:** Working cross-workbench navigation with explicit record identity.

**Validation / acceptance**

- Two owned resumes: open the older linked one from tracker and assert that exact record; unknown/foreign IDs never select data; preserve resume language and back navigation.

## OPT-021: Saving tracker details shifts interview time outside UTC

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | S      | Medium          | Optional              |

**Domain:** Frontend.

**Evidence references**

- `src/components/tracker/ApplicationDetailsDrawer.tsx:123-130` (datetime-local initialization).
- `src/components/tracker/ApplicationDetailsDrawer.tsx:146-157` (datetime-local serialization).
- `src/lib/db/applications.ts:400-413` (interviewDate persistence).

**Observed:** The datetime-local value is initialized from toISOString().slice(0,16), which produces UTC clock fields. On save new Date(value) interprets those timezone-less fields in the browser timezone, then converts to UTC. Replaying the exact expressions with TZ=Africa/Cairo changed synthetic 13:00Z to 11:00Z without an edit.

**Applicable rule:** Tracker interview scheduling must preserve the recorded instant when unrelated fields are edited.

**Why it matters:** UTC display fields and local-input parsing use different timezone models, so an unchanged form is not a round trip.

**Impact:** Interview appointments can silently move by the user timezone offset each time details are saved.

**Recommendation:** Convert the stored instant to local wall-clock fields for datetime-local and parse the same timezone on save, or use an explicit timezone contract end-to-end. Preserve the instant when the date field is unchanged.

**Expected benefit:** Accurate interview schedules and stable save behavior.

**Validation / acceptance**

- No-op save preserves the instant in UTC, Africa/Cairo and a negative-offset zone; deliberate edits serialize correctly; include DST boundaries for supported locales.

## OPT-022: Profile reorder failures remain displayed as successful moves

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | S      | Medium          | Optional              |

**Domain:** Frontend.

**Evidence references**

- `src/components/profile/EducationCard.tsx:196-218` (handleReorder).
- `src/components/profile/ProjectsCard.tsx:223-244` (handleReorder).
- `src/components/profile/SkillsCard.tsx:220-241` (handleReorder).
- `src/hooks/profile/use-experience-list.ts:36-51` (existing checked response/rollback pattern).

**Observed:** Education/project/skill reordering updates parent state and then awaits fetch without testing response.ok. Catch only logs network errors and does not restore prior state. HTTP 401/500 resolve fetch, so neither errors nor rollback occur. The newer experience hook explicitly checks response.ok and rolls back.

**Applicable rule:** Profile mutations must report persistence failure and preserve trustworthy ordering; existing experience implementation establishes the intended behavior.

**Why it matters:** Optimistic display is treated as confirmed persisted order even when the request is rejected.

**Impact:** The order changes back on reload and users receive no actionable failure feedback.

**Recommendation:** Use the checked persistence/rollback lifecycle already present in the experience hook for the other collections. Scope rollback to the current operation and show localized errors; avoid introducing a generic form framework.

**Expected benefit:** Consistent truthful ordering across profile sections.

**Validation / acceptance**

- Return HTTP 500/401 and reject the network promise: show localized failure and restore/order-refresh correctly; success survives reload; overlapping moves do not roll back newer data.

## OPT-023: Provider activation badges are never synchronized across sibling cards

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | S      | Low             | Optional              |

**Domain:** Frontend.

**Evidence references**

- `src/components/provider-settings/ProviderCardsContainer.tsx:46-81` (loadConfigs and ProviderCard mapping).
- `src/components/provider-settings/ProviderCard.tsx:41-48` (local isActive state).
- `src/components/provider-settings/ProviderCard.tsx:151-163` (handleSetActive).
- `src/app/actions/provider-settings.ts:376-393` (exclusive provider activation transaction).

**Observed:** The container does not pass onUpdated to cards. Each card stores isActive from initialState once, and activating one only sets its own isActive=true. Server activation deactivates every other provider in a transaction. No sibling state refresh is triggered.

**Applicable rule:** Provider UI must accurately represent the single active provider used by AI requests.

**Why it matters:** Exclusive server state is copied into independent local flags without a shared update owner.

**Impact:** Two providers can appear active, or first-save activation can appear inactive, while requests use a different actual server selection.

**Recommendation:** Let the container own and refresh the canonical provider list after save/activate/delete, and render card activation from that state. Preserve in-progress key/model inputs separately from activation flags.

**Expected benefit:** Accurate provider selection and one owner for exclusive state.

**Validation / acceptance**

- Activate B while A is active: only B remains marked active and the request factory uses B; first save and deleting the active provider reflect authoritative state.

## OPT-024: Failed tracker moves restore an obsolete whole-board snapshot

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | M      | Medium          | Optional              |

**Domain:** Frontend.

**Evidence references**

- `src/components/tracker/KanbanContainer.tsx:331-359` (drag move rollback).
- `src/components/tracker/KanbanContainer.tsx:379-406` (quick status rollback).
- `src/components/tracker/KanbanContainer.tsx:454-479` (independent detail/delete updates).

**Observed:** Move/status handlers capture [...cards] before awaiting a server action, then setCards(previousCards) on failure. Other cards can be updated, added, deleted or changed by Copilot while that request is pending. There is no operation-wide lock or per-record rollback predicate.

**Applicable rule:** Optimistic mutations must preserve unrelated successful updates and reconcile with persisted state.

**Why it matters:** Rolling back a single failed operation replaces the entire current board with the state before unrelated operations.

**Impact:** Successful card updates can disappear from the UI until reload, and deleted cards can reappear locally. Persisted DB changes are not themselves rolled back by this client code.

**Recommendation:** Use per-card/request-scoped reconciliation or re-fetch authoritative state. Guard responses by operation identity; avoid whole-board snapshot restoration when operations can overlap.

**Expected benefit:** Isolated rollback and a UI that reflects independent successful mutations.

**Validation / acceptance**

- Defer move A; complete detail update/add/delete B; reject A; assert B remains correct. Also race two operations on one card and preserve the latest acknowledged state.

## OPT-026: Arabic resume outreach is generated from English-only templates

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P2       | Confirmed | High       | M      | Medium          | Optional              |

**Domain:** Frontend.

**Evidence references**

- `src/hooks/tailor/useTailorOutreach.ts:8-15` (ignored language context).
- `src/hooks/tailor/useTailorOutreach.ts:30-49` (outreach templates).
- `src/components/tailor/studio/OutreachStep.tsx:19-27` (active outreach views).

**Observed:** The active studio hook only destructures profile, company and role; it never consumes lang or language. All three tones and message variants are English literals, while the surrounding controls localize to Arabic. A real-hook probe with language=AR and lang=ar returned English connection-note and email text.

**Applicable rule:** Bilingual first; spec 0015 outreach and the separate UI/content-language contract.

**Why it matters:** Arabic content selection cannot affect the generated outreach language.

**Impact:** Arabic-speaking candidates must manually translate outreach despite an Arabic resume workflow.

**Recommendation:** Generate/select outreach using the explicit content language, independent of UI locale. Reuse the existing bilingual outreach prompt/service contract where appropriate, preserving candidate grounding. Do not turn deterministic template selection into an extra model call solely for translation.

**Expected benefit:** Correct bilingual output with one explicit content-language authority.

**Validation / acceptance**

- UI EN/content AR and UI AR/content EN produce the selected content language for all tones and variants; preserve grounded facts and LinkedIn length constraints.
