# 0018. Agentic UI foundation and tool calling

**Date**: 2026-11-11
**Status**: Accepted

## Summary

This specification establishes the agentic user interface foundation and tool calling protocol for Bosla AI. We introduce four reusable compound components (AgentCopilotDrawer, AgentToolStepBadge, HitlApprovalBanner, MemoryFactPill) integrated with the Vercel AI SDK and the three tier token system. The system delivers non modal desktop side by side inspection, modal mobile drawer adaptation, strict post approval optimistic updates, and resilient bidirectional right to left and left to right mirroring.

## Requirements

**User stories**:

- As a candidate using any workspace workbench, I want an accessible copilot drawer that assists my workflow without blocking my view so that I can inspect suggestions and workbench data side by side on desktop and conveniently on mobile.
- As a candidate reviewing AI recommendations, I want to observe live execution of inspection tools and retain strict approval authority over any mutating action so that changes apply to my active record only when I explicitly confirm them.
- As an Arabic or English candidate, I want status badges, drawer animations, and approval diffs to mirror naturally across language directions without reversed icons, text reordering bugs, or unannounced screen reader changes.

**Acceptance criteria**:

- **AC-1**: `AgentCopilotDrawer` compound primitive (`Root`, `Trigger`, `Content`, `Header`, `Title`, `Body`, `Footer`) mounts responsively across desktop and mobile, rendering in non modal mode (`modal={false}`) on desktop allowing simultaneous workbench inspection, and in modal mode (`modal={true}`) with backdrop blur and focus trap on mobile viewports. Sliding animations utilize logical custom properties (`--drawer-slide-from: 100%` in LTR, `-100%` under `[dir="rtl"]`) with hardware accelerated `translate3d` transforms and explicit `dir` propagation to Radix Portal roots.
- **AC-2**: `AgentToolStepBadge` renders tool execution state through a five state lifecycle (`idle`, `calling`, `awaiting_approval`, `completed`, `failed`), displaying elapsed execution time frozen upon reaching `awaiting_approval`, localized labels and icons sourced from a bidirectional tool registry, retry triggers on failure (`onRetry`), and horizontal mirroring via `rtl:-scale-x-100` restricted strictly to directional icons while keeping symmetric status indicators unmirrored.
- **AC-3**: `HitlApprovalBanner` surfaces interactive human in the loop approval requests for mutating tools with structured diff view (displaying human readable `targetLabel`, machine `targetPath`, deterministic `actionTitle`, and ground truth `before` state read directly from active workbench state), applying optimistic updates strictly upon candidate confirmation with immediate rollback on persistence failure, and broadcasting screen reader updates via dedicated `sr-only` announcement strings and `<bdi>` bidirectional text isolation.
- **AC-4**: `MemoryFactPill` renders extracted candidate career memory facts (`skill`, `target_role`, `salary`, `experience`, `preference`) as interactive editorial chips carrying full lineage metadata (`id` derived from `toolCallId`, client ISO `createdAt`, and `sourceMessageId`), offering candidate actions to accept into profile, edit inline value with non empty validation, or dismiss.
- **AC-5**: `/api/agent` route integrates Vercel AI SDK `streamText` partitioned by execution tier (read only inspection tools execute server side, while mutating tools omit server execution and resolve on client via `onToolCall` and `addToolResult`), fortified by per user rate limiting (HTTP 429), server side message context pruning, and route navigation entity guards.
- **AC-6**: Vitest unit test suites (`agent-copilot-drawer.test.tsx`, `agent-tool-step-badge.test.tsx`, `hitl-approval-banner.test.tsx`, `memory-fact-pill.test.tsx`, `use-agent-chat.test.ts`) pass cleanly with one hundred percent coverage of RTL slide transforms, non modal desktop focus flows, multi tool approval queues, network drop error sweeps, and optimistic rollback states.

## Decision

**Chosen option**: Option 1: Client centric primitives with tiered human in the loop approvals, decoupled workbench adapters, and partitioned tool execution.

We build four reusable compound primitives on Radix UI headless components styled with three tier tokens, wired to a dedicated `/api/agent` route via Vercel AI SDK tool calling protocol. Read only inspection tools execute automatically on the server, while mutating actions pause for client side confirmation via `HitlApprovalBanner`, committing changes optimistically only after explicit approval with clean rollback on failure.

**Implementation skills**: `ai-sdk` (`vercel/ai`, `.agents/skills/ai-sdk/`) · `arabic-rtl-best-practices` (`almubarmij/arabic-ai-skills`, `.agents/skills/arabic-rtl-best-practices/`) · `tailwind-4-docs` (`lombiq/tailwind-agent-skills`, `.agents/skills/tailwind-4-docs/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `impeccable` (`almubarmij/impeccable`, `.agents/skills/impeccable/`)

## Rationale

Reasoning and options: see [rationale.md](rationale.md).

## Feature design

### 1. Data model and client contracts

Conversation state remains client side. Accepted career facts are stored in the default language-specific profile using the `career_memory` JSONB column. The migration adds this column with an empty array default. Workbench changes use authenticated server actions and existing resume and application records.

```typescript
export type ToolStepStatus = 'idle' | 'calling' | 'awaiting_approval' | 'completed' | 'failed'

export interface AgentToolStep {
  toolCallId: string
  toolName: string
  args: Record<string, unknown>
  status: ToolStepStatus
  result?: unknown
  error?: string
  startedAt: number
  approvalRequestedAt?: number
  completedAt?: number
}

export type MemoryCategory = 'skill' | 'target_role' | 'salary' | 'experience' | 'preference'

export interface MemoryFact {
  id: string
  category: MemoryCategory
  key: string
  value: string
  status: 'pending' | 'accepted' | 'rejected'
  sourceMessageId?: string
  createdAt: string
  isSaving?: boolean
  error?: string
}

export interface ProposedChanges {
  targetLabel: string
  targetPath: string
  before?: string
  after: string
  baseRevision?: string
}

export interface HitlApprovalRequest {
  toolCallId: string
  toolName: string
  actionTitle: string
  description: string
  proposedChanges: ProposedChanges
  status: 'pending' | 'approved' | 'rejected'
  isSaving?: boolean
  error?: string
  context: AgentContextPayload
}

export interface AgentContextPayload {
  page: 'tailor' | 'prep' | 'tracker' | 'workspace'
  locale: 'ar' | 'en'
  entityId?: string
  activeJobId?: string
}

export interface WorkbenchAgentAdapter {
  getCurrentSnapshot: (targetPath: string) => string | undefined
  applyMutation: (
    targetPath: string,
    value: string,
    toolName?: string,
  ) => Promise<{ rollback: () => void }>
  saveMemoryFact?: (fact: MemoryFact) => Promise<void>
}

export interface ToolMetadata {
  toolName: string
  label: { ar: string; en: string }
  isMutating: boolean
  directionalIcon?: boolean
}
```

### 2. State transitions

#### Tool execution lifecycle

- Read only tools: `idle` → `calling` → `completed` or `failed`.
- Mutating tools: `idle` → `calling` → `awaiting_approval` (execution timer freezes at `approvalRequestedAt`) → `completed` (on approval and successful application) or `failed` (on rejection or error). On retry: `failed` → `calling`.

#### Human in the loop approval flow

`pending` (diff displayed, workbench remains unchanged) → `approved` (optimistic update applied immediately to workbench, API mutation dispatched) → `persisted` (on API success) or `rolled_back` (on API failure with workbench state restored) or `rejected` (diff discarded, AI model notified of refusal via `addToolResult`).

#### Memory fact lifecycle

`pending` → `accepted` (persisted to profile) or `editing` → `accepted` or `rejected` (dismissed from view).

### 3. API surface

| Endpoint     | Method | Key inputs                                            | Key outputs                               | Auth           | Key errors                                                                           |
| ------------ | ------ | ----------------------------------------------------- | ----------------------------------------- | -------------- | ------------------------------------------------------------------------------------ |
| `/api/agent` | POST   | `messages: Message[]`, `context: AgentContextPayload` | Vercel AI SDK Data Stream with tool calls | Session cookie | 401 unauthorized, 400 invalid payload, 429 rate limit exceeded, 500 provider failure |

### 4. Value sourcing

| Action                    | Value produced / displayed                                | Source                                                                                                                                    |
| ------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Open Copilot Drawer       | Contextual prompt starter suggestions                     | Static client i18n dictionary keyed by `[page][locale]`                                                                                   |
| Stream Agent Message      | Markdown tokens                                           | Vercel AI SDK text stream from `/api/agent`                                                                                               |
| Render Tool Step Badge    | Tool name, localized label, status, elapsed duration      | `AgentToolStep` state object, tool registry mapping, and local timer frozen at `approvalRequestedAt`                                      |
| Surface HITL Card         | `actionTitle`, `description`, `targetLabel`, `targetPath` | Client deterministic derivation from `toolName` and schema args                                                                           |
| Surface Ground Truth Diff | `proposedChanges.before`                                  | Read directly from active client workbench state via `WorkbenchAgentAdapter.getCurrentSnapshot(targetPath)`                               |
| Approve HITL Action       | Optimistic UI update and server persistence               | `WorkbenchAgentAdapter.applyMutation` updating workbench immediately, then invoking profile or resume API                                 |
| Reject HITL Action        | Refusal notification to AI model                          | Client callback delivering `{ approved: false, reason: 'rejected_by_user' }` via `addToolResult`                                          |
| Render Memory Fact        | Fact chip category, key, value, metadata                  | `saveMemoryFact` tool call payload, with `id` mapped from `toolCallId`, client ISO `createdAt`, and `sourceMessageId` from active message |
| Save Fact to Profile      | Updated candidate profile record                          | Authenticated `saveAgentMemoryFact` server action updating the candidate profile                                                          |

### 5. Key invariants

- Mutating tools never modify the workbench while in `pending` state; changes remain strictly inside the `HitlApprovalBanner` diff until explicit candidate approval.
- Read only inspection tools execute automatically on the server without human interruption, logging completion via `AgentToolStepBadge`.
- The `useAgentChat` hook must be instantiated at `AgentCopilotDrawer.Root` level so closing the drawer only unmounts view nodes and never aborts in flight streams or drops pending approval requests.
- On desktop viewports, `AgentCopilotDrawer` must render in non modal mode (`modal={false}`) without focus locking or body scroll freeze, enabling candidate side by side inspection of workbench data.
- Rejecting an approval must deliver a structured refusal result to the AI model so the conversational context continues without throwing unhandled exceptions.
- In flight approvals must validate that `request.context.entityId === currentContext.entityId` before applying mutations, preventing cross document pollution during navigation.
- Local storage chat cache keys are strictly scoped by `bosla:agent-chat:${userId}:${page}:${entityId ?? 'root'}`, capped at the most recent 50 messages, and purged upon user sign out.
- Symmetrical drawer translation must animate via `translate3d(var(--drawer-slide-from), 0, 0)` with `--drawer-slide-from` flipping sign under `[dir="rtl"]`.
- Directional icons mirror using horizontal flipping (`rtl:-scale-x-100`), while non directional status indicators remain unrotated.
- Dynamic tokens, numbers, and bilingual diff strings must be wrapped in `<bdi>` elements to isolate bidirectional text.

### 6. Security model

- Every request to `/api/agent` validates user authentication via Auth.js `auth()`. Unauthenticated requests receive HTTP 401.
- All server side tool executions (`inspectJobPosting`) query Prisma with strict filtering by `session.user.id`. Resume inspection and all persistence actions also filter by the authenticated user. The agent cannot inspect or mutate records belonging to other candidates.
- External job posting descriptions are treated as untrusted text: input strings are sanitized and delimited in prompt construction to prevent indirect prompt injection.
- Rate limiting is enforced per authenticated user identifier, responding with HTTP 429 when thresholds are exceeded.
- Client payloads are validated with Zod schemas on both client and server boundaries before execution.

### 7. Configuration required

Zero new environment variables or secret keys are needed. The feature utilizes existing AI provider configuration.

### 8. Critical test scenarios

- Happy path: Opening copilot drawer in Arabic on desktop, verifying non modal workbench accessibility, requesting resume refinement, observing `AgentToolStepBadge` transition to awaiting approval with timer frozen, clicking Approve, and seeing optimistic update apply to the tailor workbench, verifies **AC-1**, **AC-2**, **AC-3**, **AC-5**.
- Failure case and retry: Network disconnect during tool execution transitions `AgentToolStepBadge` to failed status, clicking retry restarts tool execution smoothly, verifies **AC-2**, **AC-5**.
- Rejection and recovery: Clicking Reject in `HitlApprovalBanner` discards diff preview, leaves workbench untouched, notifies the AI model via `addToolResult`, and maintains conversation continuity, verifies **AC-3**, **AC-5**.
- Persistence failure rollback: Clicking Approve applies optimistic update, simulated API failure triggers rollback function from `WorkbenchAgentAdapter`, restoring original workbench text, verifies **AC-3**, **AC-6**.
- Navigation entity guard: Requesting a rewrite on resume A, closing drawer, navigating to resume B, reopening drawer, and confirming approval rejects mutation due to entity mismatch, verifies **AC-3**, **AC-5**.
- RTL mirroring: Copilot drawer slides out from the logical end across Arabic and English viewports with hardware accelerated transforms, directional icons flip horizontally, and `<bdi>` wraps prevent text corruption, verifies **AC-1**, **AC-2**, **AC-6**.
- Memory fact triage: Receiving a `saveMemoryFact` tool call displays `MemoryFactPill` with correct metadata, editing the value inline with validation, and clicking accept saves to candidate profile, verifies **AC-4**, **AC-5**.

## Build plan

The build plan follows the Tracer Bullet approach, standing up a thin vertical slice through every layer first, then expanding component depth:

1. [x] Create core TypeScript contracts, tool registry, and Zod validation schemas in `src/types/agent.ts` and `src/lib/validations/agent.ts`, satisfies **AC-5**
2. [x] Implement the `/api/agent` route in `src/app/api/agent/route.ts` with Vercel AI SDK `streamText`, rate limiting (429), context pruning, server side execution for inspection tools, and client resolved tool declarations, satisfies **AC-5**
3. [x] Build the `useAgentChat` custom React hook in `src/hooks/use-agent-chat.ts` wrapping `useChat` with tool invocation tracking, timer management, multi tool approval queues, network drop error sweeps, and scoped local storage persistence, satisfies **AC-3**, **AC-5**
4. [x] Build the `AgentToolStepBadge` primitive in `src/components/ui/agent-tool-step-badge.tsx` with five state lifecycle, elapsed execution timer freezing, tool label registry mapping, retry callback, and selective horizontal RTL mirroring, satisfies **AC-2**, **AC-6**
5. [x] Build the `HitlApprovalBanner` primitive in `src/components/ui/hitl-approval-banner.tsx` with structured diff view, ground truth snapshot display, screen reader live announcement strings, `<bdi>` isolation, and keyboard accessible Approve and Reject actions, satisfies **AC-3**, **AC-6**
6. [x] Build the `MemoryFactPill` primitive in `src/components/ui/memory-fact-pill.tsx` with category badges, lineage metadata, non empty inline editing validation, and accept or dismiss actions, satisfies **AC-4**, **AC-6**
7. [x] Build the `AgentCopilotDrawer` compound primitive in `src/components/ui/agent-copilot-drawer.tsx` using Radix Dialog, non modal desktop layout, modal mobile drawer, symmetrical translate3d keyframes, and `WorkbenchAgentAdapter` integration, satisfies **AC-1**, **AC-6**
8. [x] Write comprehensive Vitest test suites colocated with primitives (`agent-copilot-drawer.test.tsx`, `agent-tool-step-badge.test.tsx`, `hitl-approval-banner.test.tsx`, `memory-fact-pill.test.tsx`, `use-agent-chat.test.ts`), satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-6**

## Consequences

**Positive**:

- Establishes an accessible, resilient agent interaction pattern across all studio surfaces.
- Candidates gain proactive AI assistance without surrendering control over their career assets.
- Non modal desktop drawer allows seamless simultaneous comparison between AI suggestions and active workbench content.
- Clean decoupling through `WorkbenchAgentAdapter` enables mounting across Tailor Studio, Career Prep, and Kanban Tracker without page code pollution.

**Negative / tradeoffs**:

- Conversational history does not persist across separate devices due to client centric storage.
- Managing optimistic updates, rollbacks, and sequential approval queues introduces client side state complexity.

**Neutral**:

- Future AI tools must register explicit Zod schemas and declare their execution tier (server side inspection versus client resolved mutation).

## Follow-up

- [ ] Add persistent database audit logging table (`AgentAuditLog`) in PostgreSQL when multi agent collaboration and workspace analytics are introduced in future slices.
- [x] Connect the `AgentCopilotDrawer` to the living design system workbench at `/design-system` under Slice 9 Feature 23. The showcase uses local sample data.

## Workbench integration

The Tailor Studio supports approved summary edits on completed resumes. The Tracker supports approved stage changes for the selected application. Both persist accepted memory facts to the default profile for the active language. Changes are validated and scoped to the signed-in candidate. Stale proposals are rejected when the workbench snapshot changes. See [verification](verify.md) for tested flows and limitations.
