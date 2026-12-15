from record import add,checkpoint
add('OPT-011','Database','Interview prep stale-save validation is a non-atomic read then write','P1',[
 ('src/app/actions/interview-prep-actions.ts',196,235,'saveInterviewPrepAction'),('src/app/actions/agent-actions.ts',113,127,'updateAgentResumeSummary comparison pattern')],
 'saveInterviewPrepAction reads the stored JSON timestamp, compares it in application code, then updates by resume ID only. Two concurrent calls can both read the same revision and pass. The adjacent agent summary action demonstrates an updatedAt-conditioned updateMany pattern.',
 'The save action explicitly promises stale saves return 409; spec 0016 draft version safety.',
 'Checking before writing does not ensure the checked version is still current when the write occurs. The transaction-free update has no compare-and-swap predicate.',
 'Concurrent tabs or requests can silently overwrite each other despite the stale-save contract. This is separate from the client response overwrite in OPT-002.',
 'Use a server-owned revision and one atomic conditional write scoped by owner, ID and expected revision. Return 409 if no row matches. Do not use a client timestamp as the sole version authority.',
 'Reliable conflict detection and simpler save invariants.','M','Medium','High',
 ['Race two saves against the same revision in a disposable database; exactly one succeeds and the other gets 409; retry after refresh succeeds.'],True)
add('OPT-012','Performance','Profile health is independently loaded by multiple owners','P2',[
 ('src/app/[lang]/profile/page.tsx',120,131,'initial health and healthSlot'),('src/components/health/HealthProfileCard.tsx',18,22,'HealthProfileCard'),('src/components/profile/ProfileHub.tsx',140,186,'reloadHealth'),('src/components/health/HealthProfileCardClient.tsx',112,134,'handleProfileChange'),('src/lib/health/queries.ts',482,492,'getResumeHealthForProfile')],
 'The page loads initialHealthView and also renders HealthProfileCard which calls the same loader. ProfileHub calls getProfileHealthAction on first client mount despite receiving initialHealthView. Both ProfileHub and HealthProfileCardClient subscribe to profile-data-updated and each calls the action. The loader reads profile data and enters recalculateAudit transaction even for fresh audits.',
 'Audit objective: avoid unnecessary requests and duplicated orchestration, while retaining freshness.',
 'One logical health refresh has multiple independent fetch owners and separate result state. Static call paths demonstrate redundant operations; actual round-trip latency was not measured.',
 'Extra server actions/database reads and a larger race surface on profile changes.',
 'Provide one request-scoped initial health load and one client refresh owner for the active profile. Share its validated result with the hub and card. Preserve immediate explicit refresh and stale-state checks; do not add a global cross-user cache.',
 'Fewer duplicate operations and a single freshness model.','M','Medium','High',
 ['Instrument loader/action calls for initial render and one profile update; require one logical refresh; late responses from another language/profile must not replace active state.'])
checkpoint('Performance','profile page/card/hub health fan-out; health transactional reads/rules; stream parser accumulation; tracker list payloads; fonts and PDF rendering path','OPT-012','No latency, Web Vitals, heap, bundle size or DB plans measured. Unbounded tracker list/payload size and repeated stream reparsing are workload-dependent investigation candidates only')
checkpoint('Testing and reliability','Vitest config; 12 targeted modules; repository mocks; route callback tests; ingestion tests; production-mode transport tests; career-prep tests; visual QA script','OPT-002, OPT-003, OPT-006, OPT-007, OPT-011 (required regression scenarios)','12 files / 93 tests passed; no full suite, browser run, live DB integration or live provider evaluation. Existing mock tests do not establish relation ownership or DB concurrency. No mutation testing because source writes forbidden')
checkpoint('Dependencies and tooling','package manifest/lock installation boundary; ESLint/Vitest/TS configs; .nvmrc; source/config/dependency-reference scan; PDF font disk paths; visual QA script','No standalone confirmed dependency removal finding','57 declared dependencies including dev. @fontsource/newsreader has no non-manifest textual references and remains an investigation candidate. Types/react-dom/coverage packages have implicit/tool use; do not remove based on grep. Host Node v23.11.0 differs from >=24.15.0 <25')
add('OPT-013','Design system','Legacy semantic colors duplicate the primitive token values','P2',[
 ('src/app/globals.css',7,28,'primitive and semantic tokens'),('src/app/globals.css',36,57,'legacy semantic colors'),('src/app/globals.css',109,130,'dark semantics and legacy colors')],
 'surface-canvas and text-primary use var(--primitive-*) while background, foreground, card and primary repeat raw colors for both themes. Components mix both families, so changing a primitive does not propagate through the older semantic family.',
 'AGENTS.md and src/components/AGENTS.md require the strict three-tier token design system; design.md says the palette is defined once.',
 'Equivalent semantic tokens have independent value authorities rather than aliases to the same primitives.',
 'Theme changes can diverge between old and newer surfaces and require edits in multiple places.',
 'Retain the public token names and alias legacy semantics to the corresponding primitive/semantic values. Review intentional different landing/auth tones individually; do not replace brand icons or document accent palettes mechanically.',
 'One palette authority with stable component class contracts.','S','Medium','High',
 ['Resolve computed tokens in EN/AR and light/dark; screenshot primary surfaces and verify focus/contrast before and after aliasing.'])
checkpoint('Design system','design.md; globals.css tiers; component instructions; dialog centering; AuthScreen theme values; SkillMatches labels; drawer modal behavior and visual QA assertions','OPT-013','One physical utility occurrence is centered dialog left-[50%], not a demonstrated RTL bug. Treat as explicit policy exception review. No visual/keyboard/contrast run performed')
add('OPT-014','Project memory','Current setup and AI architecture docs disagree with the implementation','P2',[
 ('README.md',28,50,'runtime and test overview'),('docs/guides/development-workflow.md',7,10,'Node prerequisite'),('docs/architecture/ai-engine-and-prompts.md',60,67,'streaming transport'),('docs/architecture/ai-engine-and-prompts.md',89,100,'rewrite symbol and rate limits'),('package.json',83,85,'engines'),('src/app/api/tailor/route.ts',184,189,'toTextStreamResponse')],
 'README/workflow permit Node 20 while the manifest requires >=24.15.0 <25 and .nvmrc selects 24. README says 90 test modules while inventory has 131. AI docs describe SSE for the tailor endpoint, reference rewriteBulletWithAiAction (actual export is generateHealthRewriteAction) and claim minute/hour tailoring quotas absent in the inspected route.',
 'JSMastery memory remains authoritative for project intent; implementation claims must be verified rather than assumed.',
 'Current operating instructions and enforcement claims are stale, unlike preserved historical decisions.',
 'Incorrect setup choices, misleading security assurance and wasted agent navigation.',
 'Propose a narrow documentation reconciliation in a future change: align current runbook values and symbols to code; label intended but unenforced controls as such. Keep historical specs/decisions unchanged unless separately ratified.',
 'More trustworthy onboarding and less repeated source discovery.','S','Low','High',
 ['Verify runtime engine and supported version; resolve named symbols; map transport/quota claims to executable code; remove hardcoded test counts or derive them.'])
add('OPT-015','Project memory','Component context repeats global rules alongside a long component inventory','P3',[
 ('AGENTS.md',47,56,'global rules'),('src/components/AGENTS.md',18,60,'component catalog'),('src/components/AGENTS.md',62,79,'clean-code and spacing rules')],
 'The nested file repeats the root 120-line, hook separation, compound component, card nesting and logical spacing rules, then repeats logical spacing again in its constraints. Much of the 34-entry component structure catalog repeats filesystem and source contracts.',
 'Preservation-first context audit; AGENTS.md is canonical and nested context should provide area-specific guidance.',
 'An agent working in components must consume repeated rules and a broad catalog before the feature-specific constraint. Catalogs can drift as components change.',
 'Avoidable context and maintenance overhead; not proof that every client automatically loads all docs.',
 'Keep root rules as authority; retain nested area-specific accessibility/RTL/agent integration constraints and a short navigation map. Replace duplicate rule text with links after owner review. Preserve all valid specs and architectural history.',
 'Estimated 280-490 English tokens saved per component task under a proposed 1400-1950 character reduction; method and exact size baseline in 13-project-memory.md. No tokenizer was run.','S','Low','Medium',
 ['Ensure each unique rule remains reachable; root and nested pointers resolve; owner approves condensed inventory; verify no requirement is dropped.'],True)
checkpoint('Project memory','all 80 document heading/status/size records; root/nested AGENTS and CLAUDE pointers; scope; overview and AI architecture; development guide; design reference; relevant specs 0002/0004/0005/0006/0007/0016/0018/0019/0020/0021 excerpts','OPT-014, OPT-015','Historical blueprint and every spec mechanically covered, targeted semantic excerpts only. No blanket deletion or workflow migration. Token savings are character heuristics, not tokenizer counts')
