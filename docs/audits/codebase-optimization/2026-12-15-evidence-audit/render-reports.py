# Historical first-pass generator. Current full-site reports are updated by extend-reports.py; do not overwrite them with this script.
from pathlib import Path
import json,collections,hashlib,re
D=Path(__file__).parent; root=Path.cwd(); inv=json.loads((D/'inventory.json').read_text()); static=json.loads((D/'static-analysis.json').read_text()); signals=json.loads((D/'signals.json').read_text()); findings=[json.loads(l)for l in (D/'findings.jsonl').read_text().splitlines()]
# Final evidence corrections also live in the canonical registry.
for f in findings:
 if f['id']=='OPT-005':

  if not any(r['path']=='src/app/actions/tailor.ts' for r in f['references']): f['references'].append(dict(path='src/app/actions/tailor.ts',start_line=230,end_line=234,symbol='getTailorStudioInitialData experience projection'))
  f['observed_evidence']+=' The server initial-data projection also omits experience dates/current status, so the PDF fallback is reachable even for a profile whose database experience has real dates.'
(D/'findings.jsonl').write_text(''.join(json.dumps(f,ensure_ascii=False)+'\n'for f in findings))
F={f['id']:f for f in findings}
def write(name,text):(D/name).write_text(text.rstrip()+'\n')
def detail(f):
 refs='\n'.join(f"- `{r['path']}:{r['start_line']}-{r['end_line']}` ({r['symbol']})." for r in f['references'])
 return f"""\n## {f['id']}: {f['title']}

| Priority | Evidence | Confidence | Effort | Regression risk | Stronger-model review |
| --- | --- | --- | --- | --- | --- |
| {f['priority']} | {f['evidence_state']} | {f['confidence']} | {f['effort']} | {f['regression_risk']} | {'Required' if f['stronger_model_validation_required'] else 'Optional'} |

**Domain:** {f['domain']}.

**Evidence references**

{refs}

**Observed:** {f['observed_evidence']}

**Applicable rule:** {f['applicable_rule']}

**Why it matters:** {f['problem']}

**Impact:** {f['impact']}

**Recommendation:** {f['recommendation']}

**Expected benefit:** {f['expected_benefit']}

**Validation / acceptance**

"""+'\n'.join('- '+v for v in f['validation'])+'\n'
common='This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.'
# Mechanical coverage for every inventory file; semantic coverage deliberately limited to recorded excerpts.
semantic={}
for f in findings:
 for r in f['references']:semantic.setdefault(r['path'],[]).append({'start':r['start_line'],'end':r['end_line'],'finding':f['id']})
extra={
 'src/auth.ts':'Credentials/OAuth/JWT/session callbacks', 'src/proxy.ts':'locale negotiation, cookie guard and headers', 'src/lib/crypto.ts':'full encryption/decryption implementation', 'src/lib/prisma.ts':'full singleton implementation',
 'src/app/api/agent/route.ts':'full route', 'src/lib/ai/agent-tools.ts':'full tool definitions', 'src/lib/ai/provider-client.ts':'full model factory', 'src/lib/ai/tailor-prompt.ts':'prompt/snapshot/stream parsing excerpts',
 'src/lib/ai/prompts/agent-prompt.ts':'full system prompt', 'src/lib/ai/prompts/resume-parser.ts':'extraction call and mapping',
 'src/hooks/agent/use-hitl-queue.ts':'full approval lifecycle', 'src/hooks/agent/use-agent-storage.ts':'full storage lifecycle', 'src/hooks/agent/use-tailor-agent-adapter.ts':'full summary adapter', 'src/hooks/use-agent-chat.ts':'transport/tool callback and continuation excerpts',
 'src/hooks/profile/use-resume-import.ts':'full import lifecycle', 'src/components/profile/ImportResumeModal.tsx':'full shell', 'src/hooks/tailor/useStudioDraft.ts':'full composition', 'src/hooks/tailor/streamResume.ts':'full transport',
 'src/hooks/tailor/useStudioTransport.ts':'startup and stream cancellation excerpts', 'src/hooks/tailor/useStudioExperiences.ts':'full snapshot projection', 'src/hooks/tailor/types.ts':'profile and draft contracts', 'src/components/tailor/StudioContainer.tsx':'full composition',
 'src/components/tailor/AdaptiveStudioWizard.tsx':'full keyed session shell', 'src/components/tailor/studio/StudioView.tsx':'full view composition', 'src/components/tailor/studio/PreviewSummary.tsx':'full presentational leaf', 'src/components/tailor/studio/ResumeSummary.tsx':'full inline summary view',
 'src/components/tailor/studio/SkillMatches.tsx':'full skills view', 'src/hooks/tailor/categorizeSkills.ts':'category logic excerpts',
 'src/lib/db/profiles.ts':'work experience/education/skill CRUD excerpts', 'src/lib/db/tailored-resumes.ts':'snapshot create/read/update excerpts', 'src/lib/db/job-postings.ts':'full repository',
 'src/app/api/profile/reorder/route.ts':'full route', 'src/app/api/resumes/[id]/pdf/route.ts':'GET and POST boundary excerpts, no full POST semantic review',
 'src/lib/validations/application.ts':'full schema', 'src/lib/validations/provider-settings.ts':'full schema', 'src/lib/db/provider-settings.ts':'write and active-key handling excerpts',
 'src/lib/auth/password-reset.ts':'token verify/reset excerpts', 'src/components/ui/agent-copilot-drawer.tsx':'responsive modal state excerpts', 'src/components/ui/dialog.tsx':'centering utility signal',
 'src/components/auth/AuthScreen.tsx':'color token and layout excerpts', 'src/components/health/HealthAuditSurface.tsx':'action switch and state excerpts', 'src/lib/health/queries.ts':'freshness/transaction and public loader excerpts',
 'src/lib/fonts.ts':'full web font declarations', 'src/lib/pdf/fonts.ts':'PDF font paths/registration excerpts', 'src/lib/db/repository.test.ts':'schema test intent excerpts', 'src/lib/db/verify-runtime.test.ts':'runtime-proof test intent excerpts',
 'src/lib/db/applications.test.ts':'mock shape and create/update tests', 'src/app/api/tailor/route.test.ts':'mock/finalization test excerpts', 'src/lib/ai/tailor-prompt.test.ts':'grounding and single-employer snapshot assertions',
 'src/actions/resume-actions.test.ts':'commit tests/status assertions excerpts', 'src/app/[lang]/career-prep/career-prep.test.tsx':'stale-recovery scenario excerpts', 'src/hooks/tailor/useStudioTransport.test.ts':'production NODE_ENV setup and cancellation test',
 'scripts/visual-qa.mjs':'runner/output/network interception and viewport assertions', 'src/app/[lang]/layout.tsx':'full localized layout',
}
coverage=[]
for f in inv['files']:
 p=f['path'];coverage.append({'path':p,'mechanical':['size','extension/domain']+(['AST imports/exports/functions']if p.endswith(('.ts','.tsx'))else[])+(['regex signals']if not f['test']else[]),'semantic':('targeted'if p in semantic or p in extra else'not reviewed'),'evidence_ranges':semantic.get(p,[]),'semantic_scope':extra.get(p,'Finding evidence excerpts only'if p in semantic else'Inventory only')})
write('coverage.json',json.dumps(coverage,indent=2))
# Skill provenance and scope adaptation.
skroot=Path('/Users/abdullahmontasser/.codex/plugins/cache/agent-skills/agent-skills/0.6.19/skills');selected={'idea-refine','code-review-and-quality','code-simplification','api-and-interface-design','security-and-hardening','performance-optimization','test-driven-development','context-engineering'}
skills=[{'name':p.parent.name,'path':str(p),'bytes':p.stat().st_size,'selected':p.parent.name in selected,'read_scope':'selected methodology sections'if p.parent.name in selected else'catalog only'}for p in sorted(skroot.glob('*/SKILL.md'))]
write('skills-discovery.json',json.dumps(skills,indent=2))
write('intent-and-method.md',f"""# Audit intent and methodology

How might we reduce meaningful engineering risk and agent context cost in Bosla AI without changing its behavior or replacing its established workflow?

The audience is the project owner and an independent stronger reasoning model. Success is a verified inventory, reviewable findings with exact evidence, an ordered backlog, and explicit limits. The owner already approved scope, contextual size exceptions, static-first analysis, architecture recommendations, separate reports, memory preservation and a single agent. These decisions were not reopened.

The recommended direction is the approved sequential domain audit. Alternatives such as a line-count-only cleanup, framework migration, source mutation tests and broad architecture rewrites were excluded because they would reduce evidence quality or violate scope.

Assumptions to validate: deployed database/egress controls may add defenses absent from source; real workload sizes are unknown; current working-tree changes may still be under active development. No assumption about code quality was made based on its author or model.

## Installed methodology

Addy Osmani provenance was confirmed from the installed plugin's `.claude-plugin/plugin.json`, version 0.6.19. There are {len(skills)} actual SKILL.md files; exact paths and selection are in skills-discovery.json.

Selected skills: {', '.join(sorted(selected))}. Idea Refinement validated the problem, audience, constraints and assumptions using the already-approved brief. The one-pager is this file inside the authorized audit directory. No ideation script or unrelated docs/ideas output was created.

The code-review method supplied correctness, readability, architecture, security and performance axes; simplification supplied behavior-preserving and responsibility-based judgment; API design supplied boundaries and atomicity; testing supplied boundary/resource coverage analysis; context engineering supplied progressive disclosure. Skill guidance was used selectively, not as an implementation mandate.

## Instruction conflicts resolved

- The local JSMastery `/audit` skill bootstraps AGENTS files. Its description and ownership rules were inspected to distinguish that workflow from this audit. It was not invoked to write memory: the user's no-memory-edits rule takes precedence.
- Addy review normally asks for a clean PR checkout and suggests source mutation tests. This is explicitly a dirty-working-tree codebase audit, not a PR approval; hashes pin the inspected state. No source mutation, reset, stash or commit was performed.
- Generic skill examples use CLAUDE.md. This repository's AGENTS.md remains canonical; CLAUDE files are existing pointers.
- Idea-refine normally asks more questions and proposes docs/ideas output. The user already supplied the approved intent and authorized this audit directory, so no repeated approval or extra output location was introduced.
- Applicable repository constraints include strict logical spacing, the three-tier token system, singleton Prisma and 120-line TSX rules. The owner authorizes context-aware size exceptions. All raw violations remain visible; static JSX, PDF renderers, tests and composed primitives are not automatically refactoring tasks.

## Reproduction and safety

Only this run directory was written. Shell/AST/probe scripts and compact JSON records are included here. Baseline and final hash comparisons cover tracked and nonignored untracked files present at discovery. Secret values and real user data were not read or printed. Runtime configuration values were not dumped. No network, live database, provider calls, dependency installation or browser session was used.

The static graph includes type imports and reexports and omits dynamic/framework edges. Its SCC and unused signals are hypotheses until semantically checked. Branch counts include nested functions and are syntax heuristics, not cyclomatic complexity. Exact duplicate windows are candidate signals, not refactoring verdicts.
""")
# Inventory report
prodtsx=[f for f in inv['files']if f['type']=='.tsx'and not f['test']]
table='\n'.join(f"| `{k}` | {v['files']} | {v['lines']:,} |"for k,v in inv['types'].items())
domains='\n'.join(f"| `{k}` | {v['files']} | {v['lines']:,} |"for k,v in inv['domains'].items())
largest='\n'.join(f"| `{x['path']}` | {x['lines']:,} | {'Test'if x['test']else'Production'} |"for x in inv['largest'][:15])
viols='\n'.join(f"| `{x['path']}` | {x['lines']} |"for x in sorted(inv['ui_over_120'],key=lambda x:-x['lines']))
write('01-repository-inventory.md',f"""# Repository inventory

{common}

## Baseline and scope

Discovery enumerated {inv['tracked_and_untracked_files']} existing files using git ls-files --cached --others --exclude-standard, including pending feature changes. HEAD and the original status/hashes are in baseline.json. Deleted tracked files are absent from source counts. No Git cleanup was performed.

Source-like inventory is precisely files beneath src/, prisma/ and scripts/ with .ts, .tsx, .js, .mjs, .css, .prisma, .sql or .sh extensions. Totals: **500 files / 79,461 lines**; production **369 / 56,818**, tests **131 / 22,643**. There are {len(prodtsx)} production TSX files and 74 exceed 120 lines. Translation data is separate: 2 JSON dictionaries / 844 lines. Source plus translation data is therefore 502 files / 80,305 lines. Markdown is separately measured: 81 project documents / 702,803 UTF-8 bytes at baseline.

Excluded from ordinary source comparisons: node_modules, .next, dist/build/out, Git internals, lockfiles, binary/media/font assets, scratch/QA, vendored .agents skill assets and generated Prisma/Next/TS cache files. Prisma migrations and seed code are first-party reviewed categories, separately identifiable in the inventory. The lockfile and installed plugin metadata were inspected only for tooling/provenance context. No dependency directory size is represented as application complexity.

## Stack and map

One Next.js App Router application; manifest declares Next 16.5.1, React 19.3.0, AI SDK 7, Prisma 6, Auth.js v5 beta, PostgreSQL 16, Tailwind v4 and Vitest 5. These are manifest observations, not claims about upstream compatibility. No separate workspace manifests or competing root lockfiles were found. Server pages/actions/routes call domain helpers and the singleton at src/lib/prisma.ts; client islands own interactive forms/streaming.

Rules: root AGENTS.md, src/components/AGENTS.md, src/hooks/agent/AGENTS.md. CLAUDE.md files point to their sibling AGENTS.md. Project memory: docs/scope/, 21 numbered spec directories, docs/architecture/, design.md, PRODUCT.md and README.md. No separate function line limit was found in applicable AGENTS instructions; the explicit 120-line rule applies to TSX. Skill defaults do not silently create a project function-size policy.

## Files by type

| Extension | Files | Lines |
| --- | --- | --- |
{table}

## Files by domain

| Domain | Files | Lines |
| --- | --- | --- |
{domains}

## Largest files

| File | Lines | Category |
| --- | --- | --- |
{largest}

Large static copy, schema validation catalogs and PDF layout are different from mixed asynchronous UI responsibility. OPT-001 prioritizes the latter. See static-analysis.json for 70 ranked function signals. CareerPrepClient has 156 counted branch syntax nodes across nested closures; SkillsCard 135, ProfileHub 125 and ResumeReviewWorkbench 109. These are not measured runtime costs or standardized complexity scores.

## Dependency and repetition signals

AST import/export analysis covered {static['files']} TS/TSX files. Top recorded inbound references include button (76), auth (58), i18n types (55), Prisma singleton (55) and StudioDraft (52). Values include tests and type references, so they do not measure shipped bundle edges. High fan-in for auth and Prisma is expected centralization, not an abstraction defect.

One SCC spans profile import views and the useResumeImport hook; inspection shows type-only dependencies crossing the component/hook boundary. It is not a confirmed runtime cycle. No circular-dependency remediation task was created.

There are 61 exact normalized 10-line duplicate windows across production TS/TSX, with overlaps not consolidated (duplicate-signals.json). This is a reproducible candidate count, not 61 independent duplicate implementations. Zero-inbound and no-text-reference candidates remain in static-analysis.json/signals.json; Next route roots, scripts, type declarations and implicit tool dependencies must not be classified as dead from those signals.

## Validation

TypeScript passed with incremental writes disabled. Final full ESLint passed with 0 errors / 16 warnings. Initial lint included three audit-script require-style errors; the audit scripts now declare their standalone Node context and the full check was rerun. Source warnings are preserved. Targeted tests: 12 files / 93 cases passed; see targeted-tests.log. Host Node v23.11.0 is outside manifest >=24.15.0 <25, so supported-runtime validation remains open.

## Raw TSX policy exceedances

This table is a measured rule inventory, not an instruction to split every file. Test files are excluded; the PDF renderer is included but merits an explicit contextual exception review.

| File | Lines |
| --- | --- |
{viols}

## Coverage record

coverage.json records mechanical versus semantic coverage for every source-like file. Mechanical coverage includes sizes/imports/exports/signals; semantic review is targeted and frequently excerpt-only. All domains were assessed, but not every function/specification was read. Dictionary values, all migrations and every test assertion were not exhaustively semantically reviewed.
""")
reports={
 '02-architecture.md':('Architecture',[],'''The existing modular monolith fits the product: server pages, authenticated actions/routes, domain helpers and one Prisma singleton. Preserve the Tracer Bullet vertical slices and JSMastery decision process. There is no evidence that microservices, a new state library or a replacement architecture would improve the current defects.

The most useful architecture decisions are narrow: canonical experience identity from generation to PDF (OPT-006), ownership invariants at relation creation (OPT-007), explicit save lifecycle/revisions (OPT-002 / OPT-011), and one health refresh owner (OPT-012). Decide the identity semantics before adding a normalized job-posting unique key (OPT-004).

A 52-reference StudioDraft type couples many leaves to the aggregate hook return type, but narrow Pick types already exist and type references do not demonstrate runtime coupling. Do not replace this with context or a generic store without evidence that it simplifies change boundaries. The profile import SCC is also type-mediated, not a confirmed runtime dependency cycle.

Direct Prisma use inside server actions is not itself a rule violation: the rule requires the singleton, not mandatory repository layers. Keep simple actions simple. Extract a domain operation when it owns a reusable invariant or transaction, rather than adding a repository for every table.

Semantic scope: overview, scope, singleton, action/repository relationships, import graph, studio session composition and profile import types. Full blueprint/spec content was not treated as implemented truth.'''),
 '03-frontend.md':('Frontend and React',['OPT-001','OPT-002'],'''Server Components are used for route entry points and authentication; client boundaries generally align with interactive workbenches. The recent studio/import extraction has useful keyed session boundaries and dedicated hooks. Preserve those successful patterns.

The responsibility-heavy screens are higher value targets than mechanically dividing the PDF renderer, static copy or composed primitives. First make lifecycle behavior reviewable with focused tests. OPT-005 / OPT-006 cover resume correctness through the frontend. OPT-012 covers duplicated health refresh ownership.

Static signals: 100 production files declare use client; 44 fetch-call lines occur in production TSX. Those are counts of syntax/lines, not proof that each declaration or fetch is unnecessary. A browser profile was not recorded. Remaining auth/tracker/skills/project screens were mechanically ranked; semantic sampling does not establish a defect in every oversized component.'''),
 '04-backend.md':('Backend and APIs',['OPT-003'],'''Positive controls observed: session checks at inspected API/action boundaries, Zod payload validation, explicit profile lookup by owner in the tailor route, and owner checks before resume PDF access. Prisma is imported through the singleton. Parsing verifies content format and extracts in memory; the parser has an explicit 60-second AI timeout.

The highest priority backend issue is OPT-007 in the security report; authentication alone does not prove related entities belong to that user. The interview-prep optimistic concurrency defect is OPT-011 in the database report.

Potential future investigation: provider decryption is awaited outside some action/route catches, so configuration failures may bypass typed error returns. Resume parsing buffers before checking actual buffer length; transport/action limits provide a separate outer bound. PDF POST payload validation was not fully traced. These are coverage notes, not confirmed additional backlog items.

Deterministic work should remain deterministic: ownership, replay prevention, date/identity mapping and revision checks must not be delegated to an LLM. Existing ATS rules and fallback skill classification demonstrate this separation.'''),
 '05-database.md':('Database',['OPT-004','OPT-011'],'''Schema inspection found relational foreign keys, user/profile indexes, per-user application uniqueness, cascades, and JSON snapshots. Relation includes avoid obvious per-row repository fetching in the inspected list loaders. No database timing, cardinality data, plans or concurrency experiments were executed.

OPT-007 demonstrates that independent foreign keys do not enforce equal tenant ownership across related rows. OPT-003 covers the parsed-resume transaction lifecycle. These are integrity findings rather than claims of measured database slowness.

Potential investigation: default profile creation uses lookup/create paths while Profile has a nonunique (userId,language) index. Multiple profiles are a feature, so adding a blanket unique pair would change the contract. Review a partial default constraint only after defining the intended default invariant. No task is created from this alone.'''),
 '06-ai-engineering.md':('AI engineering',['OPT-005','OPT-006','OPT-010'],'''The provider factory centralizes SDK creation; provider keys are encrypted with AES-GCM, masked in client configuration results, and decrypted on the server. Resume extraction uses structured output. Agent read tools scope queries by owner; mutation tools omit server execute functions and go through candidate approvals and authenticated actions. The summary adapter rolls back failed persistence and the summary action uses an updatedAt-conditioned write. These are controls to preserve.

The agent client has automatic continuation for completed tool calls. Consequently, the SDK default of one server step does not independently prove a broken inspect-then-propose flow. No such finding was created. A full continuation/evaluation trace remains open.

Prompt grounding text is intended behavior, not a factual verifier. Tailoring uses delimiter parsing and position-based bullet assignment, while structured extraction/interview/outreach paths use schemas. Fix provenance before optimizing prompts for tokens. A schema proves output shape, not that claimed accomplishments were in the candidate source.

Open investigations: coherent tool-history pruning, oversized context from raw source text, cancellation/finalization races, and output factuality across providers. No live AI calls, provider retries/cost measurements or eval benchmark was run. Static question generation in suggestInterviewQuestions is deterministic and should not be replaced with an unnecessary model call.'''),
 '07-clean-code-and-simplification.md':('Clean code and simplification',[],'''OPT-001 contains the actionable responsibility-based decomposition recommendation. OPT-002 and OPT-012 are stronger simplification opportunities than generic file splitting: one save lifecycle and one refresh owner remove repeated branches and competing state authorities.

The recent tailor extraction meets the small-view intent, but many files still depend on the same aggregate draft. Do not mistake relocated line counts for eliminated complexity. Keep cohesive static leaves together where an extra file would add navigation without reducing responsibility. No immediate consolidation task is justified without a concrete caller/change scenario.

Likely cleanup candidate, not an implementation task: src/components/resume/ResumeIngestionContainer.tsx and ResumeReviewWorkbench.tsx are exported through src/components/resume/index.ts, with source references confined to that legacy cluster and tests in the static graph. The active profile path uses ImportResumeModal and its new review views. Verify dynamic imports, external consumers and retained spec contracts before consolidating or retiring the older implementation. It is not confirmed unused.

src/lib/db/applications.ts also retains a legacy updateApplicationStage implementation with different appliedAt semantics from updateApplicationStatusAndOrder. It is still referenced by tests; merging it requires deciding the intended status history behavior. Do not call it dead or delete it merely to reduce lines.

The 61 duplicate windows and zero-inbound candidates are recorded in machine artifacts. Repeated schema/copy shapes, test fixtures and sensible presentational patterns do not automatically merit shared abstractions. No wrappers or dependencies were removed.'''),
 '08-security.md':('Security',['OPT-007','OPT-008','OPT-009'],'''Threat model: untrusted clients cross authenticated Server Actions/API boundaries into user-owned records, provider credentials, file parsers and AI egress. External job descriptions/model output cross a separate data-versus-instruction boundary. Assets are candidate facts, account identity, provider keys, and tenant record integrity.

Inspected positive controls: singleton Prisma queries rather than concatenated SQL; AES-GCM with random IV/auth tag; bcrypt credential checks; owned resume/profile reads; masked key presentation; human approval for agent writes; scoped chat storage; escaped untrusted job-description tool output. These observations do not certify the entire application.

No live attacks, real record reads, secret dumps, or network scans were performed. The relation probe uses synthetic data and mocked Prisma. SSRF evidence proves URL-policy gaps, not access to any deployed internal service. Deployment WAF, RLS and egress policies were not supplied.

Open targeted review: OAuth automatic email linking assumes provider email trust; password reset validates token state before an unconditional transaction update, so concurrent consumption deserves a focused test; JWT revocation after password reset requires a product policy. File parser resource exhaustion and PDF POST input constraints were not fully analyzed. These investigations are not added to the confirmed backlog.

Rate counters are process-local. Shared enforcement is recommended as part of OPT-009 when deployment uses multiple instances; the audit does not assume a particular production topology. Dependency advisory freshness was not checked, so no assertion of absence of vulnerable dependencies is made.'''),
 '09-performance.md':('Performance',['OPT-012'],'''Verified evidence here consists of static operation paths, not wall-clock benchmarks. No numerical latency, throughput, render speed or memory savings are claimed.

Workload-dependent investigations: getApplications includes every card with rawDescription, ATS breakdown and outreach payload; quantify payload growth before splitting list/detail fetching or introducing pagination that would change full-board behavior. streamResume accumulates text and parseTailoredStream reparses the full string on updates; profile long streams before adding incremental state complexity. Health rules run twice during stale audit generation for issue discovery and exclusion scoring; measure it before changing a deterministic engine.

Web/PDF font systems serve different renderers. PDF Fontsource disk paths are real consumers, so removing those packages based only on import statements would be wrong. No blanket memoization, cache layer or bundle-import rewrite is recommended. User/locale scoping must remain part of any future cache key.'''),
 '10-testing-and-reliability.md':('Testing and reliability',[],'''Executed existing tests, with no test/source changes:

```sh
./node_modules/.bin/vitest run src/lib/db/applications.test.ts src/app/actions/application-actions.test.ts src/app/api/tailor/route.test.ts src/lib/ai/tailor-prompt.test.ts src/lib/ai/provider-client.test.ts src/lib/ai/provider-models.test.ts src/hooks/tailor/useStudioTransport.test.ts src/hooks/tailor/useTailorPdfConfig.test.ts src/hooks/agent/use-workbench-adapters.test.ts src/lib/auth/password-reset.test.ts src/actions/resume-actions.test.ts 'src/app/[lang]/career-prep/career-prep.test.tsx' --no-cache --maxWorkers=2
```

Result: **12 test files / 93 tests passed**, 2.34 seconds reported by Vitest. Logs are retained. This does not imply all 131 inventoried test files or the full project suite passed. Cache was disabled to minimize out-of-directory outputs.

Other executed checks: tsc --noEmit --incremental false passed; final full ESLint passed with 0 errors and 16 warnings; in-memory audit probes reproduced relation ownership and PDF attribution/fallback behavior. Probes use real transpiled implementation with synthetic dependency replacements and are evidence, not DB integration tests.

Important limitations: host Node v23.11.0 is unsupported by the current manifest. No build, full suite, browser/keyboard/visual QA, real PostgreSQL transaction test, provider integration or semantic grounding eval was run. Build was intentionally omitted because it generates outputs and can rewrite project agent memory, outside this audit's artifact-only writes. Formatting was checked for audit reports, not asserted for the pre-existing working tree.

The repository's mocked application tests do not model jobPosting/tailoredResume ownership. Single-employer snapshot tests do not catch cross-employer attribution. Static prompt assertions do not establish grounding. Existing career-prep stale recovery tests do not prove safety when editing while a save is pending. The required additions are attached to OPT-002, OPT-003, OPT-006, OPT-007, OPT-009 and OPT-011, rather than duplicated as separate findings.

Test-only initial states in useStudioTransport are a maintenance concern, but dedicated useStudioTransport.test.ts stubs production mode and passed. Do not claim production initialization is wholly untested. Visual QA script includes EN/AR, themes, multiple viewports, overflow, drawer scenarios and network interception; it was inspected, not executed.'''),
 '11-dependencies-and-tooling.md':('Dependencies and tooling',[],'''The manifest declares 57 combined production/dev dependencies. package-lock.json is the installation boundary; dependencies were not installed, removed, upgraded or audited against a remote advisory service. No new tool was installed. TypeScript AST analysis used the already installed compiler.

Existing tools cover lint, formatting, types, unit/component tests and browser QA. No dedicated unused-export or full runtime cycle analyzer was found; the included AST scanner explicitly omits dynamic imports and framework discovery. Do not treat it as an equivalent to a complete bundler graph.

A wider textual scan found no non-manifest @fontsource/newsreader reference, while src/lib/fonts.ts uses next/font/google for Newsreader. This is a Likely removal candidate requiring a build/PDF asset-resolution check before a task is authorized. By contrast @fontsource/geist-sans and @fontsource/ibm-plex-sans-arabic are used by PDF filesystem paths. react-dom, @types/* and @vitest/coverage-v8 can have implicit runtime/compiler/tooling uses even with no source string matches. No dependency is classified confirmed unused from a search miss.

The current host Node v23.11.0 does not satisfy engines >=24.15.0 <25; .nvmrc selects 24. Existing checks passed but need supported-runtime reproduction. README/runbook disagreement is OPT-014. ESLint has 16 source warnings (unused variables and two exhaustive-dependency warnings); generic warning cleanup is low priority compared with ownership and persistence correctness. No source edits were made to clear warnings.

The new audit CJS helpers carry a require-import lint exception local to these standalone scripts; the final full lint includes them and passes. The initial failed audit-helper lint result remains retained for transparency.'''),
 '12-design-system.md':('Design system',['OPT-013'],'''The repository has real compound primitives, logical layout utilities, light/dark semantic palettes, explicit direction providers and reduced-motion visual QA coverage in the runner. Preserve the design contracts rather than recommending a subjective redesign.

One production physical utility hit was found: centered dialog left-[50%] with negative horizontal translation. It is a literal exception to the rule, but symmetric centering is not itself evidence of a visible RTL bug. Do not mechanically swap it to start-[50%] without checking the translation in both directions.

Raw AuthScreen colors are an intentionally deep forest auth composition described in design.md. Brand SVG colors and user-selectable PDF accent palettes are different from accidental semantic token duplication; they were not all flagged as defects. OPT-013 identifies the actual dual palette authority in globals.css.

Observed bilingual follow-up candidates include English-only labels in studio skills/summary leaves and keyboard behavior of inline click targets. They were not assessed with a browser or screen reader. No claim of WCAG compliance, contrast failure, modal focus failure or visual regression is made.

PRODUCT.md still describes cobalt/pure-white art direction while design.md specifies warm paper/forest. This is a project-memory conflict included in OPT-014, requiring owner clarification in a future documentation change rather than choosing a new design during the audit.'''),
 '13-project-memory.md':('Project memory',['OPT-014','OPT-015'],'''JSMastery scope, specifications, architecture history and canonical AGENTS instructions were preserved. Completed specs are not obsolete merely because the feature shipped. The root file links the two nested contexts; the three CLAUDE files point to their sibling AGENTS files. No migration or memory cleanup was performed.

Measured context sizes (characters, not tokenizer output): root AGENTS 4,792; component AGENTS 8,734; agent-hook AGENTS 669; scope 35,354; historical architecture blueprint 49,090. The root/nested relevant combination is modest compared with indiscriminately loading all scope/spec/blueprint material. Skills are separately installed context, not application source; they should continue to load by task.

## Preservation-first context options

- OPT-015 proposes removing 1,400-1,950 characters of duplicated rule/catalog prose from nested component context after owner review. Approximate English token savings: 280-490, using 4-5 characters per token. This is a proposed editing budget, not a measured final diff or exact tokenizer count.
- For a feature task that currently reads the entire scope, loading a 2,000-4,000 character current-feature excerpt instead could avoid 31,354-33,354 characters (roughly 6,271-8,339 English-like tokens). Preserve the full scope for workflow/history and link the excerpt to its source.
- For a task that currently reads the whole blueprint, a 3,000-6,000 character navigation/decision excerpt could avoid 43,090-46,090 characters (roughly 8,618-11,523 English-like tokens). The blueprint remains available as historical context.

The latter two options are conditional loading estimates, not guaranteed automatic savings, additive universal savings or document deletion recommendations. Actual agent auto-loading configuration was not observed. Arabic/code-heavy documents can tokenize differently; no exact tokenizer was available or run. Obtain tokenizer measurements before setting a token budget as a gate.

## Coverage and navigation

Every project document was size/heading/status inventoried, including 21 spec directories. Semantic review focused on current instructions, product/design intent, scope, overview, AI architecture, development runbook and feature acceptance excerpts related to findings. The large blueprint was sampled, not read exhaustively. PRODUCT.md was added as a supplemental root-memory discovery; final total is 81 project Markdown documents / 702,803 UTF-8 bytes. The earlier 80-document checkpoint excluded it and is superseded by this final count.

Keep a short domain-to-spec navigation map and mark living operational summaries separately from historical decisions. Avoid repeating source symbol lists as long prose inventories. Any future edits should follow the existing /architect and /sync ownership rules; this audit does not bypass them.'''),
}
for name,(title,ids,intro)in reports.items():write(name,'# '+title+'\n\n'+common+'\n\n'+intro+'\n'+''.join(detail(F[id])for id in ids))
order=['OPT-007','OPT-009','OPT-008','OPT-005','OPT-006','OPT-002','OPT-011','OPT-003','OPT-010','OPT-012','OPT-004','OPT-001','OPT-013','OPT-014','OPT-015']
rows='\n'.join(f"| {i+1} | {id} | {F[id]['priority']} | {F[id]['expected_benefit']} | {F[id]['effort']} | {F[id]['regression_risk']} | {F[id]['domain']} | {F[id]['validation'][0]} |"for i,id in enumerate(order))
write('14-prioritized-backlog.md',f"""# Prioritized backlog

This is a review backlog, not authorization to implement. It contains exactly the 15 deduplicated confirmed findings from findings.jsonl. No weak hypothesis is converted into an implementation task. Priority comes first, then security/correctness impact and confidence; low-risk small work may run independently of high-risk architectural work.

| Order | ID | Priority | Expected outcome | Effort | Regression risk | Primary domain | Recommended validation |
| --- | --- | --- | --- | --- | --- | --- | --- |
{rows}

## Coherent batches and dependencies

- **A. Tenant and trust boundaries:** OPT-007 first. Establish foreign-key owner and parent consistency before any tracker refactoring. Independently review the shared authentication limiter (OPT-009) and deployment-owned Ollama egress policy (OPT-008). Both need real boundary tests; local Ollama must remain supported under explicit trusted policy.
- **B. Grounded canonical resume:** OPT-005 / OPT-006. Agree missing-field and per-experience identity contracts before changing prompts, editor state or PDF mapping. This is the highest regression-risk architecture recommendation and should land in small independently tested slices. Fix factual defaults early; do not wait for every UI extraction.
- **C. Draft/commit consistency:** OPT-011 establishes atomic server revisions, paired with OPT-002's in-flight-aware client queue. OPT-003 defines import replay semantics separately. Reproduce races/replays before refactoring. Backend revision safety should precede relying on a new autosave client.
- **D. Efficiency and cohesion:** OPT-010 bounds context at the boundary; OPT-012 gives health data one owner. Resolve OPT-004 identity semantics before a unique-index migration. Use OPT-001 as targeted follow-up extraction with behavior tests, not a blanket 74-file rewrite.
- **E. Small independent improvements:** OPT-013 aliases token authorities; OPT-014 repairs living runbook claims and resolves product/design conflict through normal ownership; OPT-015 trims duplicate component context only after preserving every distinct rule. They can be reviewed independently of the larger batches.

Effort means relative engineering size (XS/S/M/L/XL), not a delivery promise. Confidence and regression risk are independent: a confirmed defect can require a risky fix. All detailed evidence and acceptance requirements are in the primary domain reports.

## Investigation queue, excluded from implementation backlog

Likely: legacy ingestion export cluster and @fontsource/newsreader removal candidates. Unverified: password-reset concurrent consumption, OAuth email trust, deployed egress/WAF/RLS controls, stream abort/finalization ordering, PDF POST input limits, actual tracker payload/query performance and provider grounding/cost evaluation. Validate these before assigning severity or changing architecture.
""")
write('15-strong-model-review.md',"""# Independent stronger-model review

Review this audit skeptically. Reproduce the consequential claims, inspect callers/guards, and reject or downgrade findings if omitted context rules them out. Do not automatically approve recommendations. Source was not changed; no external model was invoked. This is a handoff for independent review, not a claim that independent validation occurred.

## Minimal starting context

Read 00-executive-summary.md, findings.jsonl and baseline.json. Findings apply to the recorded working tree, including the owner's pre-existing changes. The installed package/tool versions and unsupported host Node are recorded in 01-repository-inventory.md. coverage.json distinguishes targeted semantics from mechanical scans. Recheck hashes if the owner has continued editing.

## Highest-priority evidence

| ID | Targeted inspection | Challenge / reproduction |
| --- | --- | --- |
| OPT-007 (P0) | src/app/actions/application-actions.ts:86-106; src/lib/db/applications.ts:110-125,163-194,368-397; prisma/schema.prisma:338-368; src/lib/prisma.ts | Can an authenticated caller link a known foreign posting/resume ID and get included fields? Can the owned application then edit the foreign posting? Look for a constraint, middleware or deployment RLS policy that the source audit missed. probes.cjs reproduces missing checks with synthetic Prisma, not a live DB. Run a disposable two-user DB test. |
| OPT-005 (P1) | src/hooks/tailor/useTailorStream.ts:19-42; useTailorEditor.ts:5-28; useTailorSkills.ts:13-19; pdfDocument.ts:24-43; src/app/actions/tailor.ts:230-234 | Are synthetic factual defaults reachable in completed production export? Trace partial profiles and omitted dates. Verify the explicit sample flow is distinguishable. Do not reproduce real personal data in logs. |
| OPT-006 (P1) | src/lib/ai/tailor-prompt.ts:237-263; src/hooks/tailor/pdfDocument.ts:35-61; src/hooks/tailor/useTailorStream.ts | Use two employers with distinct markers and a generated bullet count different from the original. Compare saved snapshot, editor and PDF. Decide stable experience identity and migration compatibility before rewriting output. |
| OPT-002 / OPT-011 (P1 each) | src/app/[lang]/career-prep/CareerPrepClient.tsx:136-237; src/app/actions/interview-prep-actions.ts:196-235 | Defer save A, type B, then resolve A. Is B preserved? Race two server writes against the same revision; does one reliably receive 409? Server CAS and client response correlation solve different problems. |
| OPT-003 (P1) | src/app/actions/resume-actions.ts:323-335,389-428,546-556; spec 0006:115-116 | Replay an append commit and race identical requests. Is reapplying APPLIED intentionally permitted anywhere? Define intent/payload/target replay semantics rather than introducing a blanket restriction without contract review. |
| OPT-009 (P1) | src/auth.ts:59-80; src/app/actions/auth.ts:78-101; src/app/api/auth/[...nextauth]/route.ts | Exercise the actual Auth.js credentials callback with a valid CSRF flow. Does a downstream or deployment limiter close the action bypass? The audit did not send auth traffic. |
| OPT-008 (P1) | src/lib/ai/provider-models.ts:44-71; src/app/actions/provider-settings.ts:242-259; src/lib/ai/provider-client.ts:43-47 | Validate mapped addresses, DNS and redirects with mocked transports. Determine deployment trust mode before banning private hosts, because local Ollama is a valid feature. Actual internal reachability is unknown. |

Paths abbreviated in the table's middle rows are under src/hooks/tailor/ unless fully qualified. Full repository-relative references are in findings.jsonl.

## Architecture trade-offs requiring owner review

- A canonical typed resume draft reduces current divergent mappings, but changing delimiter output, saved JSON and historical snapshots at once is risky. Preserve old-read compatibility and validate one vertical slice first.
- Posting identity is ambiguous: same company/title can mean a duplicate or separate vacancies. OPT-004 needs a product decision before a unique key; do not collapse valid vacancies to simplify code.
- Atomic revisions must represent server-owned state. JSON timestamps alone and pre-write checks do not provide concurrency guarantees. Decide how generated prep, autosave and manual refresh share revisions.
- One health refresh owner is simpler than independent event listeners, but cache/user/locale isolation must remain explicit. Do not add global caching as a shortcut.
- OPT-001 should remove mixed responsibilities. Splitting static JSX until every file is under 120 lines can increase navigation cost; retain the raw violation inventory while reviewing contextual exceptions.
- Keep JSMastery specs and workflow. Resolve current PRODUCT.md versus design.md art direction through their existing ownership rules, not by silently adopting one in code.

## Lower confidence and false-positive guards

OPT-015 has Medium confidence in optimization value: duplication is real, but context savings depend on the client loading those files. Its 280-490 token estimate is a character heuristic, not a tokenizer result.

Potential legacy ingestion code and @fontsource/newsreader are Likely cleanup candidates only. No deletion task exists. Framework entry files, type declarations, implicit dependencies, PDF font disk consumers and type-only import SCCs are false-positive traps. Direct Prisma calls through the singleton do not violate a mandatory repository rule, because no such rule exists. Centered dialog left-[50%] is a literal policy exception, not a verified RTL defect. Existing auto-continuation and production-mode transport tests prevent overclaiming missing agent steps or wholly absent production-state tests.

## Open investigations and evidence limits

No live DB constraints/policies, deployment egress/WAF, runtime performance, bundle/heap profiles, full suite, visual QA or provider grounding evaluation was inspected. Password-reset claim concurrency and OAuth email trust were noticed but not fully investigated. These should not become confirmed findings without tracing actual contracts and runtime controls.

The 12 targeted files / 93 tests passed on Node v23.11.0, outside the manifest's supported range. Reproduce relevant checks on >=24.15.0 <25. Source mutation tests were deliberately omitted due to audit constraints. The initial lint run found three audit-helper style errors; after audit-local exceptions, final full lint passed with 0 errors / 16 pre-existing source warnings.

## Review output requested

For each consequential ID: accept, reject or revise, with evidence and independently assessed priority/confidence. Identify missing callers/guards, any overstated mechanism, migration risks and the smallest safe acceptance test. Leave architecture decisions open where requirements are unresolved. No implementation, commits or project-memory changes are authorized by this handoff.
""")
priorities=collections.Counter(f['priority']for f in findings);confidence=collections.Counter(f['confidence']for f in findings)
write('00-executive-summary.md',f"""# Bosla AI optimization audit

**Status:** complete as a static-first, single-agent, evidence-based assessment with targeted semantic coverage. This is not exhaustive semantic verification or production certification. All 11 requested engineering domains plus project memory have reports and checkpoints. No application source, existing memory, dependencies or Git changes were modified.

## Health assessment

Bosla AI has a coherent modular-monolith structure, established bilingual UI contracts, shared primitives, a Prisma singleton, provider encryption, deterministic scoring and substantial colocated tests. Its most consequential weaknesses are relational ownership enforcement, factual provenance across resume outputs and asynchronous save/commit lifecycles. Fixing these boundaries is more valuable than a broad framework migration or mechanical file splitting.

## Verified inventory and coverage

- Source-like inventory: **500 files / 79,461 lines**, comprising 369 production files / 56,818 lines and 131 tests / 22,643 lines. Two translation JSON dictionaries add 844 lines, for 502 code/data files / 80,305 lines under the stated inventory definition.
- UI policy inventory: **74 production TSX files exceed 120 lines**. The raw list is in 01-repository-inventory.md; no automatic 74-item refactor backlog was created.
- Project memory: **81 Markdown documents / 702,803 UTF-8 bytes**, including 21 spec directories. Addy skill discovery is separate and preserved in skills-discovery.json.
- Every source-like file has a mechanical record in coverage.json. Targeted semantics trace the highest-risk feature boundaries; large files/specs and remaining domains were sampled. Exact file coverage/ranges are recorded, not implied by repository-wide metrics.
- Findings: **15 Confirmed**; priority **P0: {priorities['P0']}, P1: {priorities['P1']}, P2: {priorities['P2']}, P3: {priorities['P3']}**. Confidence **High: {confidence['High']}, Medium: {confidence['Medium']}**. No Likely/Unverified item is counted as a confirmed backlog finding; separate investigation candidates are listed.

## Top confirmed findings

| ID | Priority | Consequence | Primary report |
| --- | --- | --- | --- |
| OPT-007 | P0 | Missing relation ownership permits cross-user application links, included data reads and an indirect posting edit path. Known record IDs are a prerequisite; evidence is source plus synthetic Prisma probe, not live exploitation. | 08-security.md |
| OPT-005 | P1 | Missing real candidate values become synthetic skills, accomplishments/contact fields and employment dates that flow into PDF output. | 06-ai-engineering.md |
| OPT-006 | P1 | Flat bullets lose employer identity; saved snapshots and PDF payloads attribute them differently. | 06-ai-engineering.md |
| OPT-002 | P1 | An older autosave response can replace a newer local interview draft. | 03-frontend.md |
| OPT-011 | P1 | Stale-save checks are a read followed by unconditional update, allowing concurrent writes to pass the same revision check. | 05-database.md |

Other significant items: import replay (OPT-003), credentials-callback limiter bypass (OPT-009), Ollama egress validation gaps (OPT-008), context bounds (OPT-010), duplicate health refresh owners (OPT-012), posting deduplication race (OPT-004), responsibility-heavy screens (OPT-001), dual token authority (OPT-013), living-doc drift (OPT-014) and repeated component context (OPT-015).

## Complexity hotspots and quick wins

Meaningful UI hotspots include ResumeReviewWorkbench (1,048 lines), CareerPrepClient (1,023), ProfileHub (923) and SkillsCard (834). Resume health action/rule files (952/940) combine substantial deterministic policy; size alone does not justify rewriting them. Static branch and dependency signals are in static-analysis.json and are labeled heuristics.

Small independent review candidates: reconcile the runtime/transport/security claims in current docs (OPT-014), alias repeated token authorities while preserving class contracts (OPT-013), and condense repeated nested context after checking unique rules (OPT-015). No dependencies or legacy implementations are confirmed removable.

## High-risk decisions

Prioritize independent validation of OPT-007, then factual defaults and experience identity. Canonical resume schema evolution, atomic save revisions, posting identity/uniqueness and hosted-versus-local egress policy require owner review and focused regression scenarios. Preserve existing sample, BYOK, bilingual, design and history contracts. Broad architecture migration is not supported by this evidence.

## Coding-agent context

Proposed component-context condensation could save approximately **280-490 tokens** per affected task. Selecting relevant scope/blueprint excerpts instead of loading entire files could avoid roughly 6.3k-8.3k and 8.6k-11.5k English-like tokens respectively in sessions that currently load those whole documents. These are character-based conditional estimates (4-5 characters/token), not tokenizer measurements or guaranteed automatic savings. Preserve the complete specs and decisions.

## Validation and limits

- TypeScript: passed, with incremental writes disabled.
- Final full ESLint: passed, **0 errors / 16 source warnings**. An earlier run's three audit-helper require-style errors were resolved within audit artifacts; the failed log remains.
- Targeted Vitest: **12 files / 93 tests passed**, 2.34 seconds reported. Audit-only in-memory probes reproduced ownership-check absence and PDF provenance/default behavior without network or database access.
- Final reference, JSONL, report/backlog and hash checks are in final-verification.json. Baseline contains original dirty status and hashes; no existing file changes are attributable to this audit.
- Host Node v23.11.0 is outside declared >=24.15.0 <25. No full suite/build, browser/visual/keyboard QA, real database concurrency, provider evaluation, advisory freshness or performance benchmark was run. No timing/cost benefit or security completeness is claimed.

Start independent review with **15-strong-model-review.md**. See 14-prioritized-backlog.md for dependency-aware batches. No implementation has been performed.
""")
