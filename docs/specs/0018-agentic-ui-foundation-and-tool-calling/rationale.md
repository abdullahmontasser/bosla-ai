# 0018. Agentic UI foundation and tool calling: Rationale

## Context

Bosla AI is building dedicated AI agent assistance across multiple studio workflows, including resume tailoring, interview preparation, and job application tracking. In previous slices, AI interactions were largely restricted to unidirectional text streaming and raw wizard wizards. As workflows grow in sophistication, candidates require proactive guidance where the AI agent inspects user context, explains its reasoning step by step, and suggests actionable mutations directly to candidate data.

Without a standardized agentic UI foundation, individual pages risk implementing fragmented, ad hoc AI interfaces. Engineers would reinvent slide over panels, custom loading spinners, and bespoke confirmation modals. Furthermore, autonomous tool calling introduces severe data corruption risks if an AI model mutates a candidate resume or profile without explicit consent. Conversely, requiring manual approval for harmless read operations creates user fatigue and destroys the natural flow of conversation.

The primary forces shaping this architecture are:

1. User trust and safety: candidates must retain total agency over their professional profiles and application records.
2. Velocity and responsiveness: read operations must execute seamlessly without blocking interaction.
3. Bilingual symmetry: all UI primitives must mirror symmetrically between right to left Arabic and left to right English without broken animations or clipped typography.
4. Minimal operational complexity: the system should leverage the existing Vercel AI SDK and client state capabilities rather than burdening PostgreSQL with ephemeral audit records during initial foundation building.
5. Non blocking inspection: desktop candidates must be able to inspect workbench state and copilot suggestions simultaneously without modal focus trapping.

## Options considered

### Option 1: Client centric primitives with tiered human in the loop approvals and decoupled workbench adapters (Chosen)

Build four reusable compound UI primitives (AgentCopilotDrawer, AgentToolStepBadge, HitlApprovalBanner, MemoryFactPill) integrated with Vercel AI SDK useChat and a dedicated /api/agent route. Tools are partitioned into two tiers: read only analysis tools execute automatically on the server, while mutating tools omit server execution and resolve on the client via interactive approval cards. Changes apply to the workbench optimistically only after explicit candidate confirmation, with ground truth before snapshots and clean rollback on persistence failure. Desktop operates in non modal mode, while mobile leverages an accessible modal drawer.

**Pros**:

- Delivers an intuitive balance between automated AI velocity and human data safety.
- Keeps conversation state client centric while storing accepted facts on the existing profile.
- Provides modular, highly reusable primitives that mount cleanly across any workspace view via WorkbenchAgentAdapter.
- Non modal desktop drawer enables effortless side by side comparison between AI proposals and current resume sections.

**Cons**:

- Requires writing client side coordination logic to manage pending approvals, rollback transitions, and sequential mutation queues.
- Conversations do not synchronize across different devices because state lives in local storage.

### Option 2: Full server side persistence with database audit logging

Create dedicated PostgreSQL tables via Prisma (AgentSession, AgentMessage, AgentToolAuditLog) and persist every conversational exchange, tool invocation, and human approval decision directly to the database.

**Pros**:

- Produces a permanent audit log for security reviews and model evaluation.
- Enables seamless cross device conversation synchronization.

**Cons**:

- Adds significant write overhead to PostgreSQL for ephemeral conversational turns.
- Requires schema migrations and slows down the delivery of the core UI primitives.
- Adds unnecessary latency to optimistic UI interactions.

### Option 3: Page specific copilot tightly coupled to the Tailor Studio

Implement the drawer and tool calling components directly inside the Tailor Studio wizard, postponing generalization until future slices.

**Pros**:

- Quick initial delivery with zero cross page abstraction.
- Direct access to local tailoring state without adapter interfaces.

**Cons**:

- Creates immediate technical debt that must be refactored when adding agent features to Career Prep or Kanban Tracker.
- Duplicates layout and styling logic across different features.

## Rationale

We selected Option 1 because it matches the project Tracer Bullet build approach and respects the three tier design system established in spec 0017.

By categorizing tools into read only analysis tools and mutating tools, we give the candidate complete sovereignty over their data without subjecting them to approval fatigue on simple lookups. Keeping conversational and step state on the client via Vercel AI SDK useChat avoids premature database complexity, allowing us to validate the end to end user experience quickly. The compound component architecture and WorkbenchAgentAdapter pattern ensure that every studio page can mount the copilot drawer with a lightweight page adapter, guaranteeing visual consistency and architectural decoupling across the entire Bosla AI platform. Non modal desktop mounting ensures candidates can review their documents in context, while bidirectional logical styling guarantees seamless Arabic and English parity.

## Persistence decision

Accepted memory facts need to survive a session. A small profile migration adds a JSONB array for these facts. Resume summaries and application stages use existing records with authenticated, user-scoped writes. Conversation history remains local. Persistent tool audit logs are deferred until a future slice needs them.
