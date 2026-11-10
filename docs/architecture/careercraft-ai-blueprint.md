# CareerCraft-AI Full-Stack Architecture Blueprint (7-Layer)

> Generated with the `software-architecture-designer-pro` skill · v1.0.0 · 2026-11-04
> Grounded against the codebase at commit `11593bb` (verified sources: `prisma/schema.prisma`, `src/auth.ts`, `src/middleware.ts`, `src/app/api/**`, `src/actions/resume-actions.ts`, `src/lib/{ai,parsing,pdf,telemetry}/**`, `src/lib/email/send-email.ts`, `src/components/AGENTS.md`).
>
> Related docs: [overview.md](./overview.md) · [ai-engine-and-prompts.md](./ai-engine-and-prompts.md) · [bilingual-rtl.md](./bilingual-rtl.md) · [resume-health-and-ats.md](./resume-health-and-ats.md)

**Layers:** [1. C4 Context/Containers](#layer-1--system-context--container-architecture-c4-l1l2) · [2. Frontend](#layer-2--frontend-client--rendering-architecture) · [3. Backend & AI](#layer-3--backend-api--ai-pipeline-architecture-c4-l3) · [4. Database & Storage](#layer-4--database-vector--storage-architecture) · [5. Runtime Sequences](#layer-5--critical-runtime-sequence-flows) · [6. Security & Deployment](#layer-6--security-observability--deployment-topology) · [7. ADRs & Bottlenecks](#layer-7--architecture-decision-records--scaling-bottlenecks)

---

## Layer 1 · System Context & Container Architecture (C4 L1/L2)

```mermaid
flowchart TB
    subgraph Client_Tier["1 - Client and Edge Tier"]
        User(["Candidate (Job Seeker)"])
        Browser["Next.js Client Islands (React 19 - Kanban DnD - Tailor Stream - Avatar Crop)"]
        EdgeMW["Edge Middleware (i18n Locale Router - Session Cookie Guard)"]
    end

    subgraph App_Tier["2 - Application and Compute Tier (Single Next.js 16 Monolith)"]
        Renderer["RSC Renderer (Layouts - Profile Hub - Tracker Data - Dictionary Load)"]
        ServerActions["Server Actions (parseResume - retryParsing - commitParsedResume)"]
        Routes["Route Handlers (/api - tailor - pdf - profile CRUD - telemetry - nextauth)"]
        AuthSvc["Auth.js v5 (JWT Strategy - PrismaAdapter - bcrypt Credentials)"]
        AIOrch["AI Orchestrator (AI SDK v7 - 5-Way Provider Router - BYOK AES-GCM Decrypt)"]
        ParseEngine["Resume Parse Engine (magic bytes - unpdf - mammoth - generateObject)"]
        RulesEngine["ATS Scoring + Health Rules Engine (rule-based - AI suggestions)"]
        PdfEngine["PDF Export Engine (@react-pdf - Arabic reshaper - bidi-js)"]
        Telemetry["Telemetry Limiter (in-process token bucket)"]
        Mailer["Transactional Mailer (src/lib/email)"]
    end

    subgraph Data_Tier["3 - Data and Storage Tier"]
        DB[("PostgreSQL 16 via Prisma 6 (13 tables - JSONB - GIN arrays - avatars as data-URI)")]
    end

    subgraph External_Tier["4 - External Ecosystem"]
        LLMCloud{{"Managed LLM APIs (OpenAI / Anthropic / Gemini / Groq)"}}
        Ollama{{"Ollama Self-Hosted (user endpoint_url)"}}
        IdPs{{"OAuth IdPs (GitHub / Google / LinkedIn - env-gated)"}}
        EMAIL{{"Resend (Transactional Email API)"}}
    end

    User -->|"HTTPS GET /[lang]/*"| EdgeMW
    EdgeMW -.->|"307 locale redirect (no Accept-Language match)"| User
    EdgeMW -->|"NextResponse.next() (locale + cookie guard passed)"| Renderer
    Renderer -->|"SSR HTML + RSC flight payload"| Browser
    Browser -->|"fetch POST /api/* (JSON + JWT session cookie)"| Routes
    Browser -.->|"Server Action POST (encrypted action ID)"| ServerActions
    Routes -->|"auth() local JWT verify"| AuthSvc
    ServerActions -->|"auth() local JWT verify"| AuthSvc
    AuthSvc -->|"bcrypt compare + user lookup (Prisma)"| DB
    AuthSvc -.->|"OAuth authorization code grant (HTTPS)"| IdPs
    AuthSvc -.->|"POST /emails via HTTPS (verification + reset links)"| EMAIL
    Routes -->|"ownership-scoped reads and writes (Prisma)"| DB
    ServerActions -->|"multipart upload + section mutations (Prisma)"| DB
    ServerActions -->|"extract text + LLM structured parse"| ParseEngine
    ParseEngine -->|"generateObject (JSON Schema mode)"| AIOrch
    Routes -->|"streamText (tailor prompt + provider config)"| AIOrch
    AIOrch -->|"HTTPS streaming completion (user API key)"| LLMCloud
    AIOrch -->|"HTTP chat completion (localhost:11434 or endpoint_url)"| Ollama
    AIOrch -.->|"chunk deltas (plain text stream)"| Routes
    Routes -.->|"text stream + x-tailored-resume-id header"| Browser
    RulesEngine -->|"atsScore - atsBreakdown - health audits (Prisma)"| DB
    Routes -->|"resume id lookup + render invocation"| PdfEngine
    PdfEngine -->|"application/pdf binary (Arabic-safe shaping)"| Routes
    Routes -->|"POST /api/telemetry (token bucket check)"| Telemetry
    Telemetry -->|"INSERT analytics_events (Prisma)"| DB
```

**Tier notes (raw truth from the schema):**

- **No Redis, no message broker, no object storage.** Rate limiting is in-process, parsing/tailoring run inline in the request lifecycle, and avatars are stored as base64 `data:` URIs in `users.image`. This is the defining scalability constraint of the current architecture.
- **One process owns everything** — the Next.js server is simultaneously the edge guard, the renderer, the LLM proxy, the document parser, the PDF typesetter, the rules engine, and the mail client.

---

## Layer 2 · Frontend Client & Rendering Architecture

### Component & Rendering Boundary

```mermaid
flowchart TB
    subgraph Server_Layer["RSC Server Layer"]
        LangLayout["[lang]/layout.tsx (dictionary load - DirectionProvider - fonts - dir=rtl for ar)"]
        RootPage["[lang]/page.tsx (landing - sample workflow data)"]
        AuthPages["[lang]/ login + signup + forgot + reset + verify (auth pages)"]
        ProfileHub["[lang]/profile/page.tsx (profile + sections server-read)"]
        TrackerPage["[lang]/tracker/page.tsx (applications board data)"]
        SettingsPage["[lang]/settings/providers/page.tsx (BYOK provider form)"]
        NotFound["[lang]/not-found.tsx (unsupported locales fall through here)"]
    end

    subgraph Client_Islands["Client Interactive Islands"]
        AuthForms["@/components/auth (sign in - sign up - forgot - reset - verification cards)"]
        KanbanBoard["@/components/tracker (dnd-kit sortable columns - slide-over drawer)"]
        TailorStudio["@/components/tailor (live AI stream consumer - unified action bar)"]
        AvatarCrop["@/components/profile (avatar crop modal - section cards)"]
        HealthUI["@/components/health (score meters - AI rewrite modal - undo toast)"]
        OutreachUI["@/components/outreach (ConnectionNoteEditor - one-click copy)"]
        PrepUI["@/components/interview-prep (STAR cards + printable prep hub)"]
        Switchers["theme-switcher + language-switcher (preserves query + hash)"]
        RtlLogic["RtlIcon wrapper (rtl:rotate-180 on directional icons)"]
    end

    Lg["GSAP Landing Sections (client juice over server sample data)"]

    LangLayout -->|"children as RSC props"| RootPage
    LangLayout -->|"children as RSC props"| AuthPages
    LangLayout -->|"children as RSC props"| ProfileHub
    LangLayout -->|"children as RSC props"| TrackerPage
    LangLayout -->|"children as RSC props"| SettingsPage
    RootPage -->|"hydrates on scroll"| Lg
    LangLayout -->|"hydrates nav + account menu"| Switchers
    LangLayout -.->|"RTL flip for dir=ar"| RtlLogic
    AuthPages -->|"hydrates form cards"| AuthForms
    ProfileHub -->|"reorder + section edit"| AvatarCrop
    TrackerPage -->|"hydrates board (dnd-kit)"| KanbanBoard
```

### 3-Tier State Management Taxonomy (as implemented)

| Tier                              | Technology (actual)                                                                                                       | Scope                                        | Mechanics & Invalidation                                                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Server & Async Cache State** | RSC reads via `src/lib/db/*` + `revalidatePath` after mutations                                                           | Profiles, sections, boards, tailored resumes | Server Actions / Route Handlers mutate Prisma then `revalidatePath`; no TanStack Query / SWR — fresh server props reconcile client views |
| **2. Global Client / App State**  | React Context only (`next-themes` ThemeProvider, Radix `DirectionProvider`) — no Redux/Zustand                            | Theme, document direction, locale cookie     | Read from cookies at the edge; ephemeral AI stream buffers live inside Tailor Studio components and are discarded on navigation          |
| **3. Local / Form / Dirty State** | Controlled inputs + shared Zod schemas (`src/lib/validations/*`); dnd-kit order arrays with fractional `sortOrder: Float` | Every edited field; O(1) Kanban drag reorder | Client-side `safeParse` before POSTs (no wasted round trips); optimistic UI closes on revalidation                                       |

### Production Folder Topology

```
src/
├── app/
│   ├── [lang]/                     # en | ar locale segment (middleware-guarded)
│   │   ├── page.tsx                # Landing + GSAP showcase
│   │   ├── login/ signup/          # Credentials + env-gated OAuth flows
│   │   ├── forgot-password/ reset-password/ verify-email/
│   │   ├── profile/                # Candidate hub
│   │   ├── tailor/                 # AI resume tailoring studio
│   │   ├── tracker/                # Kanban application tracker
│   │   ├── career-prep/ (+ print/) # Outreach + interview prep + printable prep sheet
│   │   ├── settings/providers/     # BYOK provider + model configuration
│   │   ├── design-system/          # Living style guide
│   │   └── not-found.tsx
│   └── api/
│       ├── auth/[...nextauth]/     # Auth.js catch-all
│       ├── tailor/                 # STREAMING resume generator
│       ├── resumes/[id]/pdf/       # PDF export w/ Arabic shaping
│       ├── telemetry/              # Analytics events (rate-limited)
│       └── profile/                # identity, experiences[id], skills[id],
│                                   #   educations[id], projects[id], avatar, reorder
├── actions/
│   └── resume-actions.ts (+.test)  # parse / retry / commit parsed resume
├── components/                     # auth, workspace, profile, tailor, health,
│                                   #   tracker, outreach, interview-prep, ats, landing, ui
├── lib/
│   ├── ai/          # provider-client, provider-models, tailor-prompt,
│   │                #   prompts/{resume-parser, outreach, interview-prep}, ats-prompt
│   ├── ats/         # scoring.ts (rule engine)
│   ├── parsing/     # extract.ts (unpdf + mammoth + magic bytes + limits)
│   ├── pdf/         # AtsResumeDocument, arabic-shaping, fonts, templates, render
│   ├── health/      # rules, queries, constants (resume health engine)
│   ├── db/          # profiles, applications, tailored-resumes, job-postings,
│   │                #   parsed-resumes, provider-settings, analytics, career-prep
│   ├── auth/        # require-session, email-verification, password-reset, account-linking
│   ├── email/       # send-email (Resend HTTPS, env-gated)
│   ├── i18n/        # config, get-dictionary, resume-language
│   ├── telemetry/   # client, rate-limiter
│   ├── text/        # normalize-digits, action-verbs
│   ├── validations/ # Zod schemas (12 domains, shared client+server)
│   └── prisma.ts    # singleton client
├── dictionaries/    # ar.json, en.json
├── auth.ts / middleware.ts
```

---

## Layer 3 · Backend, API & AI Pipeline Architecture (C4 L3)

### Edge middleware → Request pipeline (actual behavior)

```mermaid
flowchart LR
    IN(["HTTP Ingress"]) --> MW["Edge Middleware (matcher excludes /api - locale cookie - Accept-Language RFC quality parse - 307 redirect - protected-route cookie check)"]
    MW -->|"NextResponse.next()"| RH["Route Handler / Server Action boundary"]
    RH --> AUTH["auth() verify JWT (local - no remote call)"]
    AUTH -->|"401 on missing or expired"| R1["Zod DTO Validation (src/lib/validations)"]
    R1 -->|"400 on schema failure"| SC["Ownership Scoping (inject userId into every Prisma where)"]
    SC --> DOM["Domain libs (db - ai - ats - health)"]
    DOM --> DQ["Prisma 6 Query Engine"]
    DQ --> DB[("PostgreSQL 16")]
    RH -.->|"tailor stream only"| AI["streamText (AI SDK v7)"]
    AI -.->|"binary text chunk stream"| OUT(["Outgress + onFinish persistence hook"])
```

No CORS layer, no app-level rate limiter outside `/api/telemetry`, no global request-id propagation in the edge chain — Zod at every boundary is the primary input defense.

### AI / LLM Pipeline (two sub-pipelines, both inline)

```mermaid
flowchart TB
    subgraph Tailor_Pipeline["Tailor Streaming Pipeline (streamText)"]
        T1["POST /api/tailor"] --> T2["auth() + TailorPayloadSchema.safeParse"]
        T2 --> T3["getActiveProviderSettings (AES-256-GCM decrypt BYOK key)"]
        T3 --> T4["Resolve Profile with experiences - projects - education"]
        T4 --> T5["upsertJobPosting (dedup on user + title + company)"]
        T5 --> T6["Create TailoredResume (status=GENERATING)"]
        T6 --> T7["buildTailoringSystemPrompt + buildTailoringUserPrompt (language EN or AR)"]
        T7 --> T8["streamText (abortSignal = request.signal)"]
        T8 --> T9["toTextStreamResponse + x-tailored-resume-id header"]
        T8 -.->|"onFinish"| T10["createTailoredSnapshot -> status=COMPLETED"]
        T8 -.->|"onError or client abort"| T11["markResumeFailed -> status=FAILED (stale-guarded)"]
    end

    subgraph Parse_Pipeline["Resume Parse Pipeline (generateObject)"]
        P1["parseResumeAction (multipart formData)"] --> P2["magic bytes check (PDF signature or DOCX PK zip)"]
        P2 --> P3["enforce limits (10MB - 10 PDF pages - 50k DOCX chars)"]
        P3 --> P4["unpdf extractText or mammoth extractRawText"]
        P4 --> P5["Create ParsedResume (status=PROCESSING)"]
        P5 --> P6["parseResumeWithAi -> generateObject (resume-parser JSON Schema)"]
        P6 --> P7["status=REVIEWING with parsed_payload JSONB"]
        P7 --> P8["commitParsedResumeAction -> writes Profile sections -> status=APPLIED"]
    end
```

**Key architectural property:** no queue, no DLQ, no retry loop. Failure paths mark rows `FAILED` (provider error, parse failure, client abort — with a status-stale check preventing an abort from racing `COMPLETED`). The pipeline is crash-fast rather than crash-safe.

### Core API Contract Specification

| Method & Endpoint                                                                                                                       | Auth Scope                              | Request Payload / Params                                                                                | Response Shape & Status Codes                                                                                                                                        | Rate Limit / Idempotency                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `POST /api/tailor`                                                                                                                      | JWT session + `TailorPayloadSchema`     | `{profileId, jobTitle, companyName, rawJobDescription, language, customInstructions?, excludedSkills?}` | `200` text stream (`x-tailored-resume-id`, `x-job-posting-id`) · `400` no provider / zod / model config · `401` · `404` profile · `500` db init · `502` stream start | None (BYOK = user pays own key). Retries create new rows; failed rows remain queryable |
| `GET /api/resumes/[id]/pdf`                                                                                                             | JWT session                             | Path `id`                                                                                               | `200` `application/pdf` binary · `401` · `404` unknown id / wrong owner                                                                                              | None. Side effect: stamps `lastExportedAt`                                             |
| `GET /api/auth/[...nextauth]`                                                                                                           | Public                                  | Auth.js routes                                                                                          | OAuth handshake, CSRF-protected form posts                                                                                                                           | Auth.js defaults (no explicit throttle)                                                |
| `/api/profile`, `/api/profile/identity`, `/api/profile/experiences(+/[id])`, `skills(+/[id])`, `educations(+/[id])`, `projects(+/[id])` | JWT session + `userId` scoping          | Zod-typed JSON (`src/lib/validations/profile.ts`)                                                       | `200` mutated entity JSON · `400` zod · `401` · `404` unknown id / wrong owner                                                                                       | None. Last-write-wins (no ETag / optimistic conc)                                      |
| `POST /api/profile/reorder`                                                                                                             | JWT session                             | Array of `{id, sortOrder}` fractional floats                                                            | `200 {ok}` · `400` · `401`                                                                                                                                           | None. Idempotent (deterministic sort values)                                           |
| `POST /api/profile/avatar`                                                                                                              | JWT session (`?u=` lookup or self)      | `data:` image URI (base64)                                                                              | `204` + `revalidatePath`                                                                                                                                             | None                                                                                   |
| `GET /api/profile/avatar`                                                                                                               | JWT session or `?u=` lookup             | `u` query target user id                                                                                | `200` binary + `Cache-Control: public, max-age=86400, swr=604800` · `404` · `400` invalid data URI                                                                   | None                                                                                   |
| `POST /api/telemetry`                                                                                                                   | Public (anonymous)                      | `{name, locale, path, anonymousId?, metadata}` zod-guarded                                              | `200/204` · `400` · `429`                                                                                                                                            | **Only rate-limited endpoint** — in-process token bucket                               |
| Server Actions (`parseResumeAction`, `retryParsingAction`, `commitParsedResumeAction`)                                                  | JWT session (Auth.js origin auto-check) | Multipart formData / ids                                                                                | Action state objects (no HTTP codes)                                                                                                                                 | None — commit guards on `status=REVIEWING`                                             |

---

## Layer 4 · Database, Vector & Storage Architecture

### Entity-Relationship Diagram (strict Mermaid — mirrors `schema.prisma`)

```mermaid
erDiagram
    USERS ||--o{ ACCOUNTS : "oauth_links"
    USERS ||--o{ USER_PROVIDER_SETTINGS : "configures"
    USERS ||--o{ PROFILES : "curates"
    USERS ||--o{ PARSED_RESUMES : "uploads"
    USERS ||--o{ JOB_POSTINGS : "saves"
    USERS ||--o{ TAILORED_RESUMES : "generates"
    USERS ||--o{ APPLICATIONS : "tracks"
    USERS ||--o{ PASSWORD_RESET_TOKENS : "requests"
    PROFILES ||--o{ WORK_EXPERIENCES : "details"
    PROFILES ||--o{ EDUCATIONS : "details"
    PROFILES ||--o{ SKILLS : "details"
    PROFILES ||--o{ PROJECTS : "details"
    PROFILES ||--o| RESUME_HEALTH_AUDITS : "audited"
    PROFILES ||--o{ RESUME_HEALTH_SUGGESTIONS : "improves"
    RESUME_HEALTH_AUDITS ||--o{ RESUME_HEALTH_SUGGESTIONS : "produced"
    JOB_POSTINGS ||--o{ TAILORED_RESUMES : "tailored_for"
    JOB_POSTINGS ||--o{ APPLICATIONS : "targeted"
    TAILORED_RESUMES ||--o{ APPLICATIONS : "snapshot_used"
    PARSED_RESUMES |o--o| PROFILES : "merged_into"

    USERS {
        varchar_32 id PK "cuid() generated client-side"
        varchar_255 email UK "NOT NULL, unique B-Tree"
        text password_hash "NULL for OAuth-only users, bcrypt"
        timestamptz email_verified_at "nullable"
        text image "avatars stored as data-URI base64 (gap flagged)"
        timestamptz created_at "NOT NULL DEFAULT now()"
    }

    ACCOUNTS {
        varchar_32 id PK "cuid()"
        varchar_32 user_id FK "B-Tree index, ON DELETE CASCADE"
        varchar_64 provider "compound unique with provider_account_id"
        varchar_128 provider_account_id UK "compound unique with provider"
        text access_token "post_oAuth handshake token"
    }

    USER_PROVIDER_SETTINGS {
        varchar_32 id PK "cuid()"
        varchar_32 user_id FK "compound unique (user_id provider), ON DELETE CASCADE"
        varchar_32 provider "enum OPENAI ANTHROPIC GEMINI GROQ OLLAMA"
        text encrypted_key "NULL for OLLAMA, AES-256-GCM"
        varchar_64 iv "GCM nonce base64"
        varchar_64 auth_tag "GCM tag base64"
        varchar_128 default_model "per-provider model slug"
        text endpoint_url "NULL except OLLAMA self-hosted"
        bool is_active "DEFAULT true, router picks first active row"
    }

    PROFILES {
        varchar_32 id PK "cuid()"
        varchar_32 user_id FK "B-Tree index, ON DELETE CASCADE"
        varchar_8 language "enum EN AR - compound index (user_id language)"
        varchar_255 full_name "NOT NULL"
        text summary "NULL, feeds tailor prompt context"
        bool is_default "DEFAULT false"
        timestamptz created_at "NOT NULL DEFAULT now()"
        timestamptz updated_at "NOT NULL on update"
    }

    WORK_EXPERIENCES {
        varchar_32 id PK "cuid()"
        varchar_32 profile_id FK "compound index (profile_id sort_order), ON DELETE CASCADE"
        varchar_255 company_name "NOT NULL"
        varchar_255 job_title "NOT NULL"
        text_arr bullets "Postgres text[] XYZ bullets"
        int sort_order "DEFAULT 0 drag order"
        bool is_current "True for open positions"
    }

    SKILLS {
        varchar_32 id PK "cuid()"
        varchar_32 profile_id FK "compound index (profile_id category), ON DELETE CASCADE"
        varchar_128 name "NOT NULL"
        varchar_64 category "NULL grouping bucket"
        int sort_order "DEFAULT 0"
    }

    EDUCATIONS {
        varchar_32 id PK "cuid()"
        varchar_32 profile_id FK "compound index (profile_id sort_order), ON DELETE CASCADE"
        varchar_255 institution "NOT NULL"
        varchar_255 degree "NOT NULL"
        varchar_255 field_of_study "NULL"
    }

    PARSED_RESUMES {
        varchar_32 id PK "cuid()"
        varchar_32 user_id FK "B-Tree index, ON DELETE CASCADE"
        varchar_32 profile_id FK "NULL until applied, ON DELETE SET NULL"
        varchar_32 status "enum PROCESSING REVIEWING APPLIED FAILED"
        varchar_32 file_format "enum PDF DOCX TXT"
        varchar_32 error_code "nullable - INVALID_FORMAT etc"
        text raw_text "extracted corpus"
        jsonb parsed_payload "LLM structured JSON, reviewed before commit"
    }

    JOB_POSTINGS {
        varchar_32 id PK "cuid()"
        varchar_32 user_id FK "B-Tree index, ON DELETE CASCADE"
        varchar_255 title "NOT NULL, dedup key (user_id title company)"
        text raw_description "full JD body"
        text_arr parsed_skills "GIN index for gap analysis"
    }

    TAILORED_RESUMES {
        varchar_32 id PK "cuid()"
        varchar_32 user_id FK "B-Tree (user_id job_posting_id), ON DELETE CASCADE"
        varchar_32 profile_id FK "B-Tree index, ON DELETE CASCADE"
        varchar_32 job_posting_id FK "protects history, ON DELETE CASCADE"
        varchar_32 status "enum GENERATING COMPLETED FAILED"
        varchar_8 language "tailored output locale"
        float8 ats_score "NULL until scored"
        text_arr missing_skills "GIN index for badge rendering"
        jsonb ats_breakdown "category subscores"
        jsonb tailored_content "LLM snapshot of rewritten CV"
        jsonb outreach_message "connection note payload"
        jsonb interview_prep "STAR answers"
        timestamptz last_exported_at "NULL until PDF fetched"
        timestamptz created_at "NOT NULL composite desc index"
    }

    APPLICATIONS {
        varchar_32 id PK "cuid()"
        varchar_32 user_id FK "B-Tree index, ON DELETE CASCADE"
        varchar_32 job_posting_id FK "ON DELETE RESTRICT preserves history"
        varchar_32 tailored_resume_id FK "nullable, ON DELETE SET NULL"
        varchar_32 status "enum SAVED APPLIED INTERVIEWING REJECTED OFFER"
        float8 sort_order "fractional float for dnd-kit reorder"
        timestamptz interview_date "compound index (user_id interview_date)"
        varchar_128 compensation "NULL"
        text notes "NULL free-form"
    }

    ANALYTICS_EVENTS {
        varchar_32 id PK "cuid()"
        varchar_64 name "compound index (name created_at)"
        varchar_8 locale "en or ar"
        varchar_255 path "surfaced page"
        varchar_64 anonymous_id "nullable cookie-less visitor id"
        jsonb metadata "flexible payload"
    }

    PASSWORD_RESET_TOKENS {
        varchar_32 id PK "cuid()"
        varchar_32 user_id FK "B-Tree index, ON DELETE CASCADE"
        varchar_128 token_hash UK "SHA-256 of emailed token, unique"
        timestamptz expires_at "single use + expiry"
        timestamptz used_at "NULL until consumed"
    }

    RESUME_HEALTH_AUDITS {
        varchar_32 id PK "cuid()"
        varchar_32 profile_id FK "unique per profile, ON DELETE CASCADE"
        int overall_score "0 to 100"
        jsonb breakdown "per HealthCategory scores"
        varchar_32 rule_set_version "pins rule engine version"
    }

    RESUME_HEALTH_SUGGESTIONS {
        varchar_32 id PK "cuid()"
        varchar_32 profile_id FK "compound unique (profile_id fingerprint)"
        varchar_32 audit_id FK "nullable, ON DELETE SET NULL"
        varchar_32 category "enum IMPACT_METRICS ACTION_VERBS ATS_COMPLETENESS CONTENT_DEPTH"
        varchar_64 target_kind "enum profile sections or bullets"
        varchar_64 fingerprint "hash for idempotent re-audits"
        text original_text "verbatim baseline"
        text proposed_text "AI sentence rewrite"
        varchar_16 status "enum PENDING ACCEPTED DISMISSED"
        bool is_ai_stale "True when profile drifted after generation"
    }
```

_Attributes trimmed to load-bearing columns per table — the complete column set lives in `prisma/schema.prisma`; FK topology above is complete._

### Indexing, Cascade & Concurrency Strategy

| Table & Column(s)                                       | Index Type       | Query Pattern Optimized                      | ON DELETE Rule                             |
| ------------------------------------------------------- | ---------------- | -------------------------------------------- | ------------------------------------------ |
| `users.email`                                           | Unique B-Tree    | Login `findUnique` + account linking         | n/a                                        |
| `accounts (provider, provider_account_id)`              | Unique composite | OAuth callback reverse lookup                | cascade to user                            |
| `user_provider_settings (user_id, provider)`            | Unique composite | Resolve active BYOK provider per user        | cascade                                    |
| `profiles (user_id, language)`                          | Composite B-Tree | Per-locale workspace reads                   | cascade                                    |
| `work_experiences (profile_id, sort_order)`             | Composite B-Tree | Ordered CV assembly                          | cascade                                    |
| `job_postings.parsed_skills`                            | GIN (`text[]`)   | Skill gap intersection vs. missed skills     | cascade                                    |
| `tailored_resumes (user_id, language, created_at DESC)` | Composite        | Recent tailored resume feed                  | cascade                                    |
| `tailored_resumes.missing_skills`                       | GIN (`text[]`)   | Badge + ATS gap queries                      | n/a                                        |
| `applications (user_id, job_posting_id)`                | Unique composite | One application per job per user             | cascade                                    |
| `applications (user_id, status, sort_order)`            | Composite        | Kanban column fetch + drag order             | cascade                                    |
| `applications.job_posting_id`                           | FK               | Audit trail                                  | **RESTRICT** (history survives job delete) |
| `resume_health_audits.profile_id`                       | Unique           | One active audit per profile                 | cascade                                    |
| `resume_health_suggestions (profile_id, fingerprint)`   | Unique composite | Idempotent suggestion reuse across re-audits | cascade                                    |
| `password_reset_tokens.token_hash`                      | Unique + B-Tree  | O(1) token consumption check                 | cascade                                    |

**Concurrency note:** Kanban ordering uses fractional `sort_order: Float` (dnd-kit pattern) — the reorder endpoint must write deterministic values or two concurrent drags can invert order.

### Caching & Object Storage Topology — Current State

- **No Redis / no queue / no object storage today.** These are the real gaps that the factory template architecture assumes exist.
- **If Redis is introduced (the recommended 10x mitigation), key conventions**:
  - `rl:{ip}:{pathname}` → token bucket, TTL 60s
  - `provider:{user_id}:settings` → decrypted BYOK settings cache, TTL 5m, invalidated on settings writes
  - `tailor:{resume_id}:progress` → stream fanout once moved to a worker architecture
- **Storage:** avatars live inline in `users.image` as base64 `data:` URIs, served via `GET /api/profile/avatar` with `Cache-Control`. Recommended evolution: `stories/{user_id}/avatars/{uuid}.webp` via presigned upload, retiring the DB blob.

---

## Layer 5 · Critical Runtime Sequence Flows

### Flow 1 — Tailor Streaming Pipeline (live generation)

```mermaid
sequenceDiagram
    autonumber
    actor User as Candidate
    participant UI as Tailor Studio (Client Island)
    participant API as POST /api/tailor (Next.js)
    participant DB as PostgreSQL via Prisma
    participant KEY as Provider Settings (AES-GCM)
    participant LLM as Provider (OpenAI/Anthropic/Gemini/Groq/Ollama)

    User->>+UI: Submit JD payload (zod validated)
    UI->>+API: POST (JSON + JWT session cookie)
    API->>API: auth() verify JWT - TailorPayloadSchema.parse
    API->>+KEY: getActiveProviderSettings(userId)
    alt No active provider configured
        KEY-->>API: empty list
        API-->>-UI: 400 "No active AI provider configured"
        UI-->>User: CTA to visit /settings/providers
    else Provider resolved
        KEY-->>-API: decrypted apiKey + defaultModel
        API->>+DB: upsertJobPosting (user, title, company)
        DB-->>API: jobPosting.id (deduped)
        API->>+DB: create TailoredResume (status=GENERATING)
        DB-->>-API: tailoredResume.id
        API->>+LLM: streamText(systemPrompt + userPrompt, abortSignal=request.signal)
        loop Chunk stream
            LLM-->>API: text delta
            API-->>UI: plain text chunk + x-tailored-resume-id headers
            UI-->>User: live preview rendering
        end
        alt User cancels mid-stream
            UI-->>API: abort fetch (request.signal fires)
            API->>DB: markResumeFailed (guarded: only if still GENERATING)
            UI-->>User: row flagged FAILED, candidate profile untouched
        else Stream completes
            LLM-->>-API: onFinish (full assembled text)
            API->>DB: createTailoredSnapshot -> status=COMPLETED + tailored_content JSONB
            API-->>-UI: done (row persists for tracker + export)
        end
    end
```

### Flow 2 — Resume Upload → Parse → Commit to Profile

```mermaid
sequenceDiagram
    autonumber
    actor User as Candidate
    participant SAC as parseResumeAction (Server Action)
    participant EXT as extract.ts (unpdf / mammoth)
    participant DB as PostgreSQL via Prisma
    participant AI as AI Orchestrator (generateObject)
    participant MAIL as Resend (Transactional Email)

    User->>+SAC: Multipart formData (PDF or DOCX file)
    SAC->>+EXT: detectDocumentFormat(buffer)
    alt Magic bytes invalid OR limits breached
        EXT-->>SAC: ExtractionError (INVALID_FORMAT / FILE_TOO_LARGE / PAGE_LIMIT_EXCEEDED)
        SAC-->>User: typed error card (no row created)
    else Valid bytes
        EXT->>EXT: extractText (unpdf / mammoth) + min 20 char guard
        EXT-->>SAC: text + format + pageCount
        SAC->>+DB: createParsedResume (status=PROCESSING)
        DB-->>-SAC: parsedResumes.id
        SAC->>+AI: parseResumeWithAi (text, format) -> generateObject (JSON Schema)
        alt Provider error or malformed output
            AI-->>SAC: throw
            SAC->>DB: update status=FAILED + error_code
            SAC-->>User: Retry button (retryParsingAction)
        else Structured extract succeeds
            AI-->>-SAC: object (positions, skills, education, contact)
            SAC->>DB: update status=REVIEWING + raw_text + parsed_payload
            SAC-->>-User: Review screen (parsed data preflight)
            User->>SAC: commitParsedResumeAction(id)
            SAC->>DB: TX: upsert Profile sections - update status=APPLIED
            DB-->>SAC: committed
            SAC-->>User: navigate to /profile with hydrated sections
        end
    end

    rect rgb(240, 240, 240)
        note over SAC,MAIL: Account lifecycle side-channel: email verification and password reset both call send-email (Resend HTTPS) with env-gated API key and noreply@careercraft.ai from address
    end
```

---

## Layer 6 · Security, Observability & Deployment Topology

### Security & Trust Boundaries (actual configuration)

| Mechanism               | Implementation                                                                                                               | Assessment                                                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Session**             | Auth.js v5 `session.strategy: 'jwt'` + PrismaAdapter, cookie `authjs.session-token` (HttpOnly, secure in prod, SameSite=Lax) | JWT is stateless and edge-readable; **cannot be revoked server-side** (no DB session check per request)                            |
| **Credentials**         | bcrypt compare + email/password flows + recovery via `password_reset_tokens` (SHA-256 hash, single-use `usedAt`, expiry)     | Sound; verification and reset hashing decouple DB from raw tokens                                                                  |
| **OAuth**               | GitHub/Google/LinkedIn with `allowDangerousEmailAccountLinking: true`, env-gated per-provider                                | **Risk flag:** account merge trusts provider-verified email claims — acceptable if all three pre-verify, but worth explicit review |
| **AuthZ**               | No Postgres RLS; every Prisma query scopes by `userId` in `where` (app-layer ownership)                                      | Consistent but unenforced — one missed `where` = cross-tenant leak                                                                 |
| **CSRF**                | Server Actions + Auth.js automatic origin validation; API routes same-origin only (no explicit CORS)                         | Sound for a first-party SPA                                                                                                        |
| **Provider key crypto** | AES-256-GCM envelope (`encrypted_key` + `iv` + `auth_tag`), decrypted per-request, never persisted                           | Solid; Ollama `endpoint_url` is user-supplied — allowlist it to prevent internal SSRF-pivoting                                     |
| **Input defense**       | Zod at every boundary; upload `detectDocumentFormat` magic bytes; size/page/char ceilings                                    | Strong                                                                                                                             |
| **Rate limiting**       | In-process token bucket, **only on `/api/telemetry`**                                                                        | Weak — LLM/parse endpoints unthrottled (BYOK shifts cost, not abuse potential)                                                     |

### Observability (actual — gaps marked)

- ✅ Product analytics: `/api/telemetry` → `analytics_events` (name, locale, path, anonymousId, metadata) with in-process token-bucket throttling.
- ✅ Rule auditability: `resume_health_audits.rule_set_version` pins engine versions — cross-version behavior is reconstructible.
- ❌ No structured logs (console.error only), no trace/correlation IDs, no Sentry/OTel, no `/health/live` or `/health/ready` ops endpoints (`src/lib/health/*` is the resume-health domain engine, not ops health).
- ❌ No CI workflow (no `.github/` directory); quality gates are local husky + lint-staged + prettier + eslint + `vitest run`.

### Deployment & Packaging Topology

```mermaid
flowchart LR
    Dev["Local Dev (docker compose PostgreSQL 16)"] --> Git["git push (GitHub)"]
    Git --> Quality["Husky pre-commit (lint-staged - prettier - eslint) + Vitest"]
    Quality -.->|"missing: no CI workflow"| CI{{"GitHub Actions (RECOMMENDED gap)"}}
    CI --> Build["next build --webpack (React 19 + App Router)"]
    Build --> Deploy["Node Server Runtime (Vercel or self-hosted container)"]
    Deploy --> Runtime["Next.js Runtime Pods"]
    Runtime --> DBm[("Managed PostgreSQL 16 (prisma migrate deploy)")]
    Runtime -.->|"long-lived text streams - maxDuration config needed"| Browser["Browser Clients (EN / AR)"]
```

No Tauri/Electron packaging exists — this is a pure web SaaS. If a desktop shell is ever desired, the `react-pdf` pipeline could be reused behind a sidecar, but that is not the current architectural posture.

---

## Layer 7 · Architecture Decision Records & Scaling Bottlenecks

### ADR Matrix

| Domain              | Chosen Technology / Pattern                                                                      | Why (Pros)                                                                                | Trade-offs (Cons)                                                                              | Alternatives Considered                                           |
| ------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Overall shape       | Next.js 16 App Router monolith (RSC + Route Handlers + Server Actions)                           | One deployable, one auth boundary, maximal server component reuse for bilingual SSR       | LLM/PDF workloads squeeze render node capacity; single process = single failure surface        | Separate FastAPI/Nest service mesh (overkill at current scale)    |
| Auth                | Auth.js v5 JWT + PrismaAdapter + Credentials + 3 OAuth                                           | Zero-infra auth, provider parity, env-gated onboarding                                    | JWT not revocable server-side; `allowDangerousEmailAccountLinking` risk                        | Database sessions (revocable) or access token + refresh rotation  |
| AI orchestration    | Vercel AI SDK v7 `streamText` / `generateObject` + 5-provider BYOK router                        | Provider portability, users pay their own tokens, schema-constrained output               | No retry/fallback chain; router code in the hot path; plain text stream (no typed events)      | LangGraph or a custom orchestrator                                |
| Concurrency         | Inline parse & stream (no queue, no worker, no DLQ)                                              | Zero moving parts, instant UX, no infra cost                                              | Request held open for the full LLM stream; crash persistence is terminal-FAILED only           | BullMQ + Redis worker + SSE-by-id pattern                         |
| Persistence         | PostgreSQL 16 + Prisma 6, JSONB payloads + `text[]` GIN                                          | ACID, relational candidate model, flexible snapshots, array skill indexes                 | JSONB snapshot bloat; no vector layer yet (no semantic job matching)                           | pgvector / separate document store                                |
| PDF export          | Server-side `@react-pdf/renderer` + `arabic-persian-reshaper` + `bidi-js` + IBM Plex Sans Arabic | Pixel-perfect bilingual CV, no browser dependency, deterministic RTL typography           | CPU and font memory heavy per instance; serverless cold starts                                 | Headless Chromium print (heavier) or client print CSS (RTL drift) |
| i18n                | Middleware locale redirect + `[lang]` segment + JSON dictionaries + logical CSS utilities        | SSR correct hreflang, engineered RTL/LTR parity (RtlIcon, `line-mask`, DirectionProvider) | Unsupported locales fall to generic `notFound()`; dictionary growth                            | next-intl baked-in routing                                        |
| Transactional email | Resend HTTPS API (`send-email.ts`, env-gated `RESEND_API_KEY`)                                   | Simple HTTP send, custom `from` line, no SMTP infra                                       | Third-party dependency for auth-critical mail; no queue means signup can block on mail latency | SMTP relay or vendored auth mailer                                |
| Testing             | Vitest colocated `.test.ts(x)` beside every lib/action                                           | Domain logic is heavily unit tested (scoring, i18n, auth, parsing, validation)            | No integration/E2E suite (no Playwright), not CI-enforced                                      | Vitest + Playwright + GitHub Actions                              |
| Rate limiting       | In-process token bucket (telemetry only)                                                         | Zero dependencies, works single-instance                                                  | Not shared across replicas; LLM endpoints unthrottled                                          | Redis-backed limiter middleware                                   |

### Scale & Failure Bottleneck Analysis (1x → 10x → 100x)

| #   | Bottleneck (breaks first at…)                                                              | Failure Mode                                                                     | Exact Mitigation                                                                                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Long inline LLM streams tie up request slots** (10x: ~50–100 concurrent generations)     | Request-pool exhaustion; serverless `maxDuration` kill → incomplete resumes      | Move tailoring to a queue + worker: `POST /api/tailor` enqueues and returns `202 + resume_id`; worker streams to `tailor:{resume_id}:progress` pub/sub; client polls or subscribes; DLQ for `FAILED` re-parses |
| 2   | **PostgreSQL connection exhaustion** (10x: serverless fan-out)                             | Each instance opens a private pool → `too many clients`                          | PgBouncer transaction pooling (or Prisma Accelerate); decouple app concurrency from DB concurrency                                                                                                             |
| 3   | **In-memory rate limiter + unthrottled AI paths** (10x: multi-tab loops, shared anonymity) | Per-instance counters diverge; abusive `POST /api/tailor` burns asymmetric quota | Redis-backed shared limiter as middleware; per-user concurrency cap (1 active stream) + burst quota                                                                                                            |
| 4   | **Base64 avatars + JSONB snapshot bloat** (100x)                                           | Row bloat, slow reads, backup growth                                             | Object storage (`stories/{user}/avatars/{uuid}.webp`) + presigned uploads; snapshot retention policy                                                                                                           |
| 5   | **No provider fallback chain** (100x: LLM 429/5xx windows)                                 | One degraded provider stalls the flagship feature                                | Circuit breaker + ranked fallback router (e.g. OpenAI → Groq → Ollama) with optional datacenter key                                                                                                            |
| 6   | **Arabic PDF rendering CPU** (100x)                                                        | Export latency spikes; font memory pressure                                      | Dedicated warm PDF pool, queued exports, pre-render on generation, cache by `resume_id + profile hash`                                                                                                         |

---

### Summary Verdict

**Strengths:** disciplined boundaries — full-coverage input validation, ownership scoping everywhere, env-gated OAuth, per-key envelope crypto, rule-versioned health audits, colocated Vitest coverage of pure logic, and a genuine bilingual SSR architecture (an engineering commitment, not a translation overlay).

**Biggest architectural debt:** the "single monolith runs LLM streaming + document parsing + PDF typesetting synchronously inside the request" posture — the pattern that fails first at 10x load. Priority-ordered hardening: **(1) queue the tailor/parse flows, (2) shared Redis limiter + connection pooling, (3) observability baseline (trace IDs, Sentry, `/health` endpoints), (4) object storage for avatars, (5) provider fallback router.**
