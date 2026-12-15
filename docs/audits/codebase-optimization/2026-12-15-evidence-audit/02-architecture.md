# Architecture

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

The existing modular monolith fits the product: server pages, authenticated actions/routes, domain helpers and one Prisma singleton. Preserve the Tracer Bullet vertical slices and JSMastery decision process. There is no evidence that microservices, a new state library or a replacement architecture would improve the current defects.

The most useful architecture decisions are narrow: canonical experience identity from generation to PDF (OPT-006), ownership invariants at relation creation (OPT-007), explicit save lifecycle/revisions (OPT-002 / OPT-011), and one health refresh owner (OPT-012). Decide the identity semantics before adding a normalized job-posting unique key (OPT-004).

A 52-reference StudioDraft type couples many leaves to the aggregate hook return type, but narrow Pick types already exist and type references do not demonstrate runtime coupling. Do not replace this with context or a generic store without evidence that it simplifies change boundaries. The profile import SCC is also type-mediated, not a confirmed runtime dependency cycle.

Direct Prisma use inside server actions is not itself a rule violation: the rule requires the singleton, not mandatory repository layers. Keep simple actions simple. Extract a domain operation when it owns a reusable invariant or transaction, rather than adding a repository for every table.

Semantic scope: overview, scope, singleton, action/repository relationships, import graph, studio session composition and profile import types. Full blueprint/spec content was not treated as implemented truth.
