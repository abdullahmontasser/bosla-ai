<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Build approach

Tracer Bullet (vertical slices through every layer, proving the whole pipe early).

## Stack

Next.js App Router, TypeScript, PostgreSQL 16, Prisma ORM, Auth.js v5, Vercel AI SDK, Tailwind CSS v4, and Vitest.

## Commands

```bash
# Use the Node.js version in .nvmrc (Node.js 24)
# Install dependencies
npm install

# Dev server
npm run dev

# Build
npm run build

# Test
npm run test

# Lint and format
npm run lint
npm run format:check

# Local database (PostgreSQL 16)
docker compose up -d
```

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title/index.md`.

## Rules

- Always import and use the Prisma client singleton from `src/lib/prisma`, never create a direct instance with `new PrismaClient()`
- Keep account email tokens private to delivery and confirmation. Use `src/lib/auth` for shared credential admission and session revocation. Use session ownership when reading or changing tracker relations.
- Use the approved destination and transport in `src/lib/ai/ollama-config.ts` and `src/lib/ai/ollama-transport.ts` for Ollama requests. See [account protection release evidence](docs/specs/0022-account-data-protection-repairs/release-evidence.md) for hosted checks.
- Next.js App Router: prefer Server Components by default, use `'use client'` only when browser interaction or state is needed
- Bilingual first: design layout primitives with support for right to left Arabic and left to right English using CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`). Never write physical `ml-`, `mr-`, `pl-`, `pr-`, `left-`, or `right-`
- Design system: build all UI to `design.md` adhering strictly to the 3-Tier Design System Tokens (Tier 1: Primitives, Tier 2: Semantics, Tier 3: Components & CVA variants in globals.css)
- 120-line UI rule: any `.tsx` file exceeding 120 lines must be decomposed into a Layout Shell, a Presentational Leaf, or a dedicated Custom Hook
- Logic separation: isolate data fetching, stream parsing, and business logic into dedicated Custom Hooks (`src/hooks/` or `src/features/*/hooks/`); keep JSX purely presentational
- Zero nested card soup: never nest `<Card>` inside `<Card>`; use 1px editorial hairline dividers (`border-border-hairline` / `divide-border-hairline`) and compound primitives (`SplitWorkbench`, `Surface`)
- Compound component pattern: model complex components with Radix-like compound primitives (`Root`, `Header`, `Title`, `Body`, `Footer`) rather than bulky multi-prop APIs
- Tests: write unit tests using Vitest, placed beside implementation files with `.test.ts` / `.test.tsx` extension

## Agent skills

- [ai-sdk](.agents/skills/ai-sdk/): `vercel/ai`, multi provider streaming and agent workflows
- [arabic-rtl-best-practices](.agents/skills/arabic-rtl-best-practices/): `almubarmij/arabic-ai-skills`, right to left layouts and Arabic typography
- [react-pdf-kit-nextjs-app-router](.agents/skills/react-pdf-kit-nextjs-app-router/): `react-pdf-kit/agent-skills`, React PDF export and Next.js App Router integration
- [nextjs-app-router-patterns](.agents/skills/nextjs-app-router-patterns/): `wshobson/agents`, Next.js App Router and Server Components
- [prisma-client-api](.agents/skills/prisma-client-api/): `prisma/skills`, Prisma Client queries and data patterns
- [vitest](.agents/skills/vitest/): `antfu/skills`, Vitest unit testing conventions
- [tailwind-4-docs](.agents/skills/tailwind-4-docs/): `lombiq/tailwind-agent-skills`, Tailwind CSS v4 documentation and patterns
- [ux-writing-arabic](.agents/skills/ux-writing-arabic/): `almubarmij/arabic-ai-skills`, Arabic UX writing, microcopy, and tone guidelines
- [web-dnd-dnd-kit](.agents/skills/web-dnd-dnd-kit/): Drag and drop with @dnd-kit, sortable lists and collision detection
  MCP servers: @modelcontextprotocol/server-postgres (recommended)

## Context files

- [src/lib/profile/AGENTS.md](src/lib/profile/AGENTS.md) documents avatar storage, public delivery, and browser image sources.

- [src/hooks/agent/AGENTS.md](src/hooks/agent/AGENTS.md): Copilot state, approvals, storage, and workbench adapters
- [src/components/AGENTS.md](src/components/AGENTS.md): UI component library, bilingual primitives, and accessibility conventions

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
