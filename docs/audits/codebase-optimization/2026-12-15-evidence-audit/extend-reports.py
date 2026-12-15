from pathlib import Path
import json,collections,re
D=Path(__file__).parent
rows=[json.loads(l)for l in (D/'findings.jsonl').read_text().splitlines()]
for f in rows:
 for r in f['references']:
  if f['id']=='OPT-022'and r['path']=='src/hooks/profile/use-experience-list.ts':r['end_line']=51
  if f['id']=='OPT-023'and r['path'].endswith('ProviderCardsContainer.tsx'):r['end_line']=81
 if f['id']=='OPT-005':
  for p,s,e,y in [('src/app/actions/profile-ai.ts',73,80,'project fallback'),('src/app/actions/profile-ai.ts',131,135,'summary fallback'),('src/app/actions/profile-ai.ts',196,201,'experience fallback'),('src/hooks/tailor/useTailorOutreach.ts',25,49,'outreach factual fallback')]:
   if not any(r['path']==p and r['start_line']==s for r in f['references']):f['references'].append(dict(path=p,start_line=s,end_line=e,symbol=y))
  marker=' Full-site follow-up also found'
  if marker not in f['observed_evidence']:f['observed_evidence']+=marker+' generic unsupported claims in profile-ai fallback descriptions/summaries/bullets and outreach templates. These return success even without a model result. They are additional instances of this same grounding defect, not new duplicate findings.'
(D/'findings.jsonl').write_text(''.join(json.dumps(f,ensure_ascii=False)+'\n'for f in rows));F={f['id']:f for f in rows}
def write(name,s):(D/name).write_text(s.rstrip()+'\n')
def detail(f):
 refs='\n'.join(f"- `{r['path']}:{r['start_line']}-{r['end_line']}` ({r['symbol']})."for r in f['references'])
 return f"""## {f['id']}: {f['title']}

| Priority | Evidence | Confidence | Effort | Regression risk | Stronger-model review |
| --- | --- | --- | --- | --- | --- |
| {f['priority']} | {f['evidence_state']} | {f['confidence']} | {f['effort']} | {f['regression_risk']} | {'Required'if f['stronger_model_validation_required']else'Optional'} |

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
primary={'03-frontend.md':['OPT-018','OPT-020','OPT-021','OPT-022','OPT-023','OPT-024','OPT-026'],'08-security.md':['OPT-016','OPT-017','OPT-019'],'12-design-system.md':['OPT-025']}
for name,ids in primary.items():
 s=(D/name).read_text().split('<!-- FULL-SITE-FOLLOW-UP -->')[0].rstrip()
 write(name,s+'\n\n<!-- FULL-SITE-FOLLOW-UP -->\n\n# Full-site follow-up findings\n\n'+ '\n'.join(detail(F[id])for id in ids))
# Refresh the original grounding detail after expanding its evidence.
p=D/'06-ai-engineering.md';s=p.read_text();start=s.index('## OPT-005:');end=s.index('## OPT-006:');s=s[:start]+detail(F['OPT-005'])+'\n'+s[end:];write(p.name,s)
# Evidence-only file coverage: no uninspected file is promoted just because tests executed.
coverage=json.loads((D/'coverage.json').read_text());extra={}
def cover(paths,scope):
 for p in paths:extra[p]=scope
cover(['src/app/[lang]/page.tsx','src/app/[lang]/login/page.tsx','src/app/[lang]/signup/page.tsx','src/app/[lang]/forgot-password/page.tsx','src/app/[lang]/reset-password/page.tsx','src/app/[lang]/verify-email/page.tsx','src/app/[lang]/tailor/page.tsx','src/app/[lang]/tracker/page.tsx','src/app/[lang]/career-prep/page.tsx','src/app/[lang]/career-prep/print/page.tsx','src/app/[lang]/settings/providers/page.tsx','src/app/[lang]/design-system/page.tsx','src/app/[lang]/not-found.tsx','src/app/[lang]/career-prep/print/PrintControls.tsx'],'Full-site route entry, guard, parameter/navigation and render-boundary review; source excerpts/full small entries, no browser run')
cover(['src/app/actions/password-reset-actions.ts','src/app/actions/email-verification-actions.ts','src/lib/auth/password-reset.ts','src/lib/auth/email-verification.ts','src/lib/auth/account-linking.ts','src/lib/email/send-email.ts','src/components/auth/ForgotPasswordForm.tsx','src/components/auth/ResetPasswordForm.tsx','src/components/auth/VerifyEmailCard.tsx','src/app/actions/account-linking-actions.ts'],'Authentication/reset/verification/linked-account lifecycle and email transport excerpts')
cover(['src/app/api/profile/route.ts','src/app/api/profile/identity/route.ts','src/app/api/profile/experiences/route.ts','src/app/api/profile/experiences/[id]/route.ts','src/app/api/profile/educations/route.ts','src/app/api/profile/educations/[id]/route.ts','src/app/api/profile/projects/route.ts','src/app/api/profile/projects/[id]/route.ts','src/app/api/profile/skills/route.ts','src/app/api/profile/skills/[id]/route.ts','src/app/api/profile/avatar/route.ts','src/app/api/telemetry/route.ts'],'API session/schema/repository boundary trace; education/project/skill routes reviewed via symbol/call excerpts, not every catch/JSX line')
cover(['src/hooks/profile/use-bullet-assistant.ts','src/hooks/profile/use-experience-form.ts','src/hooks/profile/use-experience-list.ts','src/hooks/profile/use-resume-skills.ts','src/components/profile/EducationCard.tsx','src/components/profile/ProjectsCard.tsx','src/components/profile/SkillsCard.tsx','src/components/profile/IdentityCard.tsx','src/components/profile/AvatarCropModal.tsx','src/components/profile/LanguageProfileSwitch.tsx'],'Profile mutation/reorder/language/AI and avatar crop lifecycle excerpts')
cover(['src/components/tracker/KanbanContainer.tsx','src/components/tracker/KanbanCard.tsx','src/components/tracker/ApplicationDetailsDrawer.tsx','src/components/tracker/QuickAddApplicationModal.tsx','src/hooks/agent/use-tracker-agent-adapter.ts'],'Tracker state, navigation, scheduling, modal and persistence excerpts')
cover(['src/components/provider-settings/ProviderCard.tsx','src/components/provider-settings/ProviderCardsContainer.tsx','src/components/provider-settings/ProviderSwitcher.tsx'],'Provider state ownership, selection and update lifecycle excerpts')
cover(['src/hooks/tailor/useTailorAts.ts','src/hooks/tailor/useTailorOutreach.ts','src/hooks/tailor/useTailorHistory.ts','src/hooks/tailor/useTailorSteps.ts','src/components/tailor/TailorStudioContent.tsx','src/components/tailor/studio/AtsStep.tsx','src/components/tailor/studio/AtsIssues.tsx','src/components/tailor/studio/AtsResults.tsx','src/components/tailor/studio/ConnectionNote.tsx','src/components/tailor/studio/OutreachStep.tsx','src/components/ats/AtsWorkbench.tsx','src/components/outreach/OutreachWorkbench.tsx'],'Studio scoring/outreach/history/session/navigation and legacy workbench lifecycle excerpts')
cover(['src/app/actions/ats-engine.ts','src/app/actions/outreach-actions.ts','src/app/actions/skills-actions.ts','src/app/actions/profile-ai.ts','src/app/actions/resume-health.ts','src/app/actions/career-prep-actions.ts','src/lib/db/career-prep.ts','src/lib/ats/scoring.ts','src/lib/parsing/extract.ts','src/lib/telemetry/client.ts'],'Domain service action/input/scoring/health/parser/telemetry lifecycle excerpts')
cover(['src/components/interview-prep/RehearsalStudio.tsx','src/components/interview-prep/StarQuestionCard.tsx'],'Career-prep rehearsal timer, keyboard and draft component excerpts')
cover(['src/components/landing/Reveal.tsx','src/components/landing/ProductStory.tsx','src/components/landing/LandingFooter.tsx','src/components/landing/LandingMobileNav.tsx','src/components/workspace/WorkspaceMobileMenu.tsx','src/components/workspace/WorkspaceSettingsMenu.tsx','src/components/ui/language-switcher.tsx','src/components/ui/theme-switcher.tsx','src/lib/i18n/resume-language.ts'],'Public/workspace navigation, animation cleanup, reduced-motion and locale/content-language lifecycle excerpts')
cover(['src/components/design-system/token-inventory.ts','src/components/design-system/token-inspector.tsx'],'Showcase server CSS token loading/parser and client search/view excerpts')
cover(['src/lib/auth/password-reset.test.ts','src/lib/auth/email-verification.test.ts','src/app/api/profile/avatar/route.test.ts'],'Additional regression coverage assertions inspected; full suite execution does not imply all test assertions semantically reviewed')
for f in rows:
 for r in f['references']:
  if int(f['id'].split('-')[1])>=16:extra.setdefault(r['path'],'Full-site finding evidence excerpts')
for c in coverage:
 if c['path']in extra:
  c['semantic']='targeted';c['semantic_scope']=extra[c['path']];c['follow_up_review']=True
 for f in rows:
  for r in f['references']:
   if c['path']==r['path']and int(f['id'].split('-')[1])>=16:
    ref={'start':r['start_line'],'end':r['end_line'],'finding':f['id']}
    if ref not in c['evidence_ranges']:c['evidence_ranges'].append(ref)
write('coverage.json',json.dumps(coverage,indent=2));reviewed=sum(c['semantic']=='targeted'for c in coverage)
C=collections.Counter(f['priority']for f in rows);conf=collections.Counter(f['confidence']for f in rows)
# Replace current outcome summaries; retain first-pass history only in explicit logs/checkpoints.
write('00-executive-summary.md',f"""# Bosla AI full-site optimization audit

**Status:** complete as a static-first audit with a full-site follow-up requested by the owner. No application source, project memory, dependencies or pre-existing Git changes were modified. The follow-up adds **11 confirmed findings** and broadens the evidence for OPT-005. Total: **26 Confirmed findings**, with **P0: {C['P0']}, P1: {C['P1']}, P2: {C['P2']}, P3: {C['P3']}**. Confidence: **High {conf['High']}, Medium {conf['Medium']}**.

## Scope and health

The repository has a coherent modular monolith, bilingual layout contracts, shared primitives, encrypted BYOK credentials and substantial colocated tests. The new review spans public/locale entry points, login/signup/reset/verification, profile CRUD/import/reordering/avatar/health, studio/history/scoring/outreach/PDF, tracker/scheduling/details, career prep/rehearsal/print, provider settings and the design-system showcase. Trust boundaries, identity and async state authority deserve attention before broad structural refactoring.

Inventory remains **500 source-like files / 79,461 lines** (369 production / 56,818 lines; 131 test files / 22,643 lines), plus two dictionary JSON files / 844 lines. Project memory: **81 Markdown documents / 702,803 UTF-8 bytes**, with 21 spec directories. **{reviewed} source-like files** now have targeted semantic review records; all 500 have mechanical coverage. The 74 production TSX files over 120 lines remain a raw policy inventory, not 74 automatic refactor tasks.

Full-site means every main user journey and page entry category is represented, not that every file/branch was inspected or every screen rendered. coverage.json and 16-full-site-follow-up.md state the actual boundaries. No Bosla instance was found listening on the expected local development ports; no browser/dev server was started, avoiding out-of-scope generated outputs and memory updates.

## Highest-priority confirmed findings

| ID | Priority | Consequence |
| --- | --- | --- |
| OPT-016 | P0 | Production without configured mail returns a usable reset URL to the unauthenticated requester, enabling conditional account takeover. Synthetic production-mode probe confirmed the capability; actual deployment configuration is unknown. |
| OPT-007 | P0 | Application creation accepts foreign relation IDs, exposing included fields and an indirect foreign-posting edit path. Known IDs are required. |
| OPT-019 | P1 | Server accepts active SVG avatars and serves the markup as same-origin SVG. Accepted active content/response reproduced; direct browser script execution and deployed CSP remain untested. |
| OPT-005 / OPT-006 | P1 | Synthetic candidate facts and lost per-employer provenance can produce inaccurate saved/exported resumes. Follow-up also traced profile AI/outreach fallbacks. |
| OPT-018 | P1 | Studio ATS scoring floors results at 68 and accept-all forces 98 while adding unverified skills. Real-hook synthetic probe reproduced both values. |

Other significant correctness issues: reset-token concurrent reuse (OPT-017), interview time shifting on no-op save in non-UTC zones (OPT-021), old autosave responses (OPT-002), non-atomic stale-save checks (OPT-011), import replay (OPT-003), credentials limiter bypass (OPT-009) and Ollama egress policy gaps (OPT-008).

## Practical review batches

Review the two P0 boundaries first. Follow with active-upload isolation and token claims, then canonical candidate truth/scoring/provenance and interview scheduling. Tracker linked-resume selection, operation-scoped rollback, provider active state, reorder errors, modal focus and Arabic outreach now have concrete backlog entries (OPT-020, OPT-022 through OPT-026).

Quick independent improvements: fail-closed production reset previews (S), timezone round-trip correction (S), provider activation state (S), checked reorder results (S), living-doc reconciliation (OPT-014) and semantic token aliases (OPT-013). Each still needs its acceptance tests. Higher-risk decisions remain canonical resume schema/history compatibility, atomic save revisions, posting identity and deployment-owned hosted/local egress policy. No framework or workflow migration is recommended.

Context proposals remain preservation-first: approximately 280-490 English-like tokens from duplicate nested context; conditional scope/blueprint excerpt loading could avoid roughly 6.3k-8.3k and 8.6k-11.5k tokens in tasks currently loading whole files. These use 4-5 characters/token, not actual tokenization. Keep specifications and history intact.

## Validation and limitations

- **Full Vitest suite passed: 131 files / 956 tests**, 33.94 seconds reported. One JSDOM navigation-not-implemented diagnostic appeared; it did not fail the suite and does not provide real navigation evidence. Original targeted run also passed (12 files / 93 tests).
- TypeScript passed with incremental writes disabled; final ESLint/format results are recorded in final-verification.json. Earlier audit-helper lint errors were corrected only inside audit artifacts.
- Synthetic probes reproduce reset-capability disclosure, concurrent unconditional token writes, active avatar MIME/body, score constants, Arabic outreach language and exact Cairo datetime round-trip expressions. No real accounts, tokens, mail, provider calls or database writes were used.
- Host **Node v23.11.0** remains outside manifest **>=24.15.0 <25**. Reproduce critical checks on the supported runtime.
- No production build, deployed browser/keyboard/visual QA, real DB concurrency, live security exploitation, provider evaluation, dependency advisory freshness or performance benchmark was run. No latency/cost improvement or complete security certification is claimed.
- final-verification.json compares all 822 baseline file hashes, source evidence ranges, JSONL, primary reports and the consolidated backlog. Existing source and memory remain unchanged.

Start with **15-strong-model-review.md**. See **14-prioritized-backlog.md** and **16-full-site-follow-up.md** for current review order and expanded journey coverage. No implementation was performed.
""")
# Expanded backlog, every finding exactly once as an actionable row.
order=['OPT-016','OPT-007','OPT-019','OPT-009','OPT-008','OPT-017','OPT-005','OPT-006','OPT-018','OPT-021','OPT-002','OPT-011','OPT-003','OPT-020','OPT-023','OPT-022','OPT-024','OPT-025','OPT-026','OPT-010','OPT-012','OPT-004','OPT-001','OPT-013','OPT-014','OPT-015']
table='\n'.join(f"| {n+1} | {id} | {F[id]['priority']} | {F[id]['confidence']} | {F[id]['expected_benefit']} | {F[id]['effort']} | {F[id]['regression_risk']} | {F[id]['domain']} | {F[id]['validation'][0]} |"for n,id in enumerate(order))
write('14-prioritized-backlog.md',f"""# Prioritized backlog

The current backlog contains exactly **26 confirmed findings**, including 11 from the full-site follow-up. This is a review artifact, not implementation authorization. Priority and demonstrated mechanism lead the ordering; confidence, scope, effort/risk and dependencies refine it. No weak hypothesis becomes a task.

| Order | ID | Priority | Confidence | Expected outcome | Effort | Regression risk | Primary domain | Recommended validation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
{table}

## Coherent batches and dependencies

- **A. Accounts, tenants and network trust:** OPT-016 and OPT-007 first, independently. OPT-019 isolates upload content; OPT-017 atomically consumes capabilities; OPT-009 centralizes login limits; OPT-008 defines deployment-owned egress while preserving trusted local Ollama. Use synthetic/disposable boundary tests, never real account probes.
- **B. Truthful canonical resume:** OPT-005 / OPT-006 / OPT-018. Agree missing-fact representation, stable experience identity and one deterministic scoring authority. Then make linked-record selection explicit (OPT-020). Keep historical snapshots and sample contracts compatible.
- **C. Time and persistence:** OPT-021 fixes timezone round trips. Pair server revision enforcement (OPT-011) with the client autosave lifecycle (OPT-002). Define import replay (OPT-003). Scope tracker rollback (OPT-024) and profile reorder failure handling (OPT-022) to the correct operation.
- **D. Whole-site interaction contracts:** OPT-023 gives provider activation one authority; OPT-025 reuses accessible modal primitives; OPT-026 selects outreach content language explicitly. These do not require a new state library or general UI rewrite.
- **E. Efficiency and cohesion:** OPT-010 bounds model context; OPT-012 consolidates health refresh ownership; OPT-004 resolves posting identity before uniqueness migrations; OPT-001 targets mixed responsibility rather than all size violations.
- **F. Independent smaller maintenance:** OPT-013 aliases palette authorities, OPT-014 reconciles living docs/product art direction through normal ownership, and OPT-015 condenses duplicated context while retaining unique rules and history.

Effort is XS/S/M/L/XL relative size, not a delivery estimate. Confidence and regression risk remain separate. Detailed evidence and full acceptance criteria appear once in each finding's primary domain report and in findings.jsonl.

## Unresolved investigations, excluded from implementation tasks

Legacy ingestion/export cluster and @fontsource/newsreader remain Likely cleanup candidates. Deployed WAF/RLS/CSP/egress controls, OAuth email trust, other outstanding reset tokens/session revocation, forwarded-host reset URL poisoning, live provider factuality, stream finalization ordering, PDF POST input/resource limits and actual query/payload/runtime performance remain unverified. Password-reset concurrent claim was promoted to OPT-017 after targeted review; it is no longer an unresolved hypothesis.
""")
write('10-testing-and-reliability.md',"""# Testing and reliability

The first pass ran 12 targeted files / 93 cases successfully. At the owner's full-site follow-up, the entire existing suite was executed without source or test edits:

```sh
./node_modules/.bin/vitest run --no-cache --maxWorkers=2
```

**Result: 131 test files / 956 tests passed**, 33.94 seconds reported. full-tests.log contains the result. One JSDOM diagnostic, `Not implemented: navigation to another Document`, appeared. It did not fail the run, but means simulated navigation is not browser navigation proof. Cache was disabled. Host Node v23.11.0 is still outside declared >=24.15.0 <25.

TypeScript passed with --noEmit --incremental false. The final ESLint and artifact-format checks are recorded in final-verification.json. Initial lint found three require-style errors in audit-only helpers; those were corrected using exceptions confined to the standalone audit scripts. Existing application lint warnings were not changed.

## What the passing suite does not establish

- OPT-016: current reset/verification tests expect previews in test mode; they do not prove production mail misconfiguration never discloses a capability.
- OPT-017: sequential rejection of already-used tokens does not test two callers passing the initial read together.
- OPT-007: application repository mocks do not establish cross-tenant relational ownership or DB constraints.
- OPT-019: current avatar tests check ordinary stored image responses, not server rejection of active SVG or direct document navigation.
- OPT-005 / OPT-006 / OPT-018: prompt strings and single-employer fixtures do not establish factual resume content, employer attribution or truthful end-to-end scoring.
- OPT-002 / OPT-011 / OPT-024: deferred overlapping responses need separate assertions from sequential save/rollback tests.
- OPT-020 / OPT-021 / OPT-022 / OPT-023 / OPT-025 / OPT-026: exact linked record, timezone round trip, rejected reorder, exclusive provider state, modal focus and content-language behavior need targeted acceptance scenarios in their finding records.

These coverage gaps are attached to concrete findings rather than duplicated as test-count findings. No arbitrary coverage target or code-quality score is assigned.

## Audit-only probes

probes.cjs and probes.log: synthetic foreign relation IDs, PDF attribution/defaults and URL-policy examples. extension-probes.cjs and extension-probes.log: fake production/no-mail reset capability, unconditional concurrent token writes, accepted active-avatar bytes and real Response MIME/body. extension-state-probes.cjs and extension-state-probes.log: the actual ATS/outreach hooks with a minimal synthetic React state adapter, and exact timezone conversion expressions under TZ=Africa/Cairo.

These probes execute inspected implementation with synthetic dependency replacements. They do not emulate PostgreSQL transaction isolation, browser rendering, browser script execution or production deployment headers. No credentials/tokens were printed. No network, live database/provider/mail or real user data was used.

## Remaining validation

Reproduce security/concurrency tests with a disposable two-user PostgreSQL database and supported Node runtime. Use an isolated browser for direct-avatar navigation and keyboard focus checks. Run EN/AR plus both theme/mobile viewports for affected UI changes. Existing visual-qa.mjs includes viewport/theme/drawer assertions and network interception; it was inspected, not run.

No production build, deployed browser/visual/keyboard QA, provider grounding evaluation, fresh dependency advisory scan or runtime performance benchmark was executed. A local Bosla server was not found on expected development ports. Starting Next would generate out-of-scope outputs and can update agent files, so no server was started under the artifact-only audit constraint. No mutation testing was performed because application source edits are forbidden.
""")
# Remove stale current limitations while retaining checkpoint history of the first pass.
for name in ['01-repository-inventory.md','02-architecture.md','04-backend.md','05-database.md','06-ai-engineering.md','07-clean-code-and-simplification.md','08-security.md','09-performance.md','11-dependencies-and-tooling.md','12-design-system.md','13-project-memory.md','intent-and-method.md']:
 p=D/name;s=p.read_text()
 s=s.replace('Targeted tests: 12 files / 93 cases passed; see targeted-tests.log.', 'Initial targeted tests: 12 files / 93 cases passed. Follow-up full suite: 131 files / 956 tests passed; see full-tests.log.')
 s=s.replace('password reset validates token state before an unconditional transaction update, so concurrent consumption deserves a focused test;', 'password-reset concurrent consumption is now confirmed as OPT-017;')
 s=s.replace('No full suite/build, browser/keyboard/visual QA,', 'Full suite passed; no production build, browser/keyboard/visual QA,')
 s=s.replace('No full suite, browser run, live DB integration', 'Full suite passed; no browser run or live DB integration')
 s=s.replace('They were not assessed with a browser or screen reader.','Arabic outreach language was subsequently confirmed as OPT-026. Remaining label/inline-target observations were not assessed with a browser or screen reader.')
 if name=='04-backend.md':s=s.replace('PDF POST payload validation was not fully traced.', 'Follow-up traced PDF POST input-to-render mapping: it trusts request fields/types and lacks schema limits; resulting malformed-input/resource behavior remains an investigation, not a new measured DoS finding.')
 write(name,s)
pagepaths=sorted(str(p)for p in Path('src/app').rglob('page.tsx'))
routes=sorted(str(p)for p in Path('src/app/api').rglob('route.ts'))
journeys=[
 ('Public landing and localization','home metadata/JSON-LD, localized links, mobile navigation, reduced-motion cleanup','No new confirmed landing defect; source-only review of boundaries, not full visual inspection'),
 ('Login/signup and account access','public page guards, callback handling, reset/verification helpers, linked accounts','OPT-016, OPT-017; previous OPT-009. OAuth trust, URL host trust and session revocation remain open'),
 ('Profile identity and collections','API ownership/schema chains, experience form/list hooks, education/projects/skills persistence and reorder','OPT-022; previous OPT-001/OPT-005/OPT-012. No claim of every form-field branch execution'),
 ('Avatar upload and retrieval','canvas conversion, server schema, public data URI MIME response','OPT-019; public avatar availability is intentional in current tests and is not separately called an ownership defect'),
 ('Resume ingestion and parsing','review hooks, text extraction, status/commit contracts and fallback categories','Previous OPT-003/OPT-005; no live file upload or parser fuzzing'),
 ('Tailor/history and linked navigation','route parameters, initial-data projection, record-keyed sessions and tracker links','OPT-020; previous OPT-005/OPT-006'),
 ('ATS workbenches','active hook scoring, accept-all, legacy canonical server engine and displayed results','OPT-018; real-hook synthetic probe, not external ATS validation'),
 ('Recruiter outreach','active template hook, localized surrounding views, legacy autosave/service','OPT-026; OPT-005 extended for unsupported fallback claims'),
 ('PDF export','GET owner/snapshot projection and POST canvas body mapping','Previous OPT-005/OPT-006; no new live render/performance claim'),
 ('Tracker board and scheduling','move/status/detail/add/delete state boundaries, resume links and datetime expressions','OPT-020, OPT-021, OPT-024, OPT-025; previous OPT-007'),
 ('Provider settings','exclusive server activation, independent card flags and container refresh ownership','OPT-023; previous OPT-008. No live provider calls'),
 ('Health audit','accept/undo claims, stale-target checks, transactional loaders and UI refresh','Previous OPT-012; conditional claims are positive existing controls, not replaced wholesale'),
 ('Career prep/rehearsal/print','guarded selection, draft actions, timers, keyboard handlers and print owner lookup','Previous OPT-002/OPT-011; actual keyboard/printing not executed'),
 ('Design showcase/shared navigation/telemetry','CSS token parser, client inspector, locale/theme switches, mobile menu and telemetry routing','Previous OPT-013; no new subjective redesign or telemetry performance verdict'),
]
write('full-site-coverage.json',json.dumps({'purpose':'Owner-requested expansion of the existing read-only audit','route_entry_paths':pagepaths,'api_route_paths':routes,'journeys':[dict(journey=a,inspected=b,outcome=c)for a,b,c in journeys],'mechanical_source_files':500,'targeted_semantic_source_files':reviewed,'browser_run':False,'full_suite':{'files':131,'tests':956,'passed':True,'duration_seconds_reported':33.94},'limits':'Coverage is by journey/entry boundary and selected implementation excerpts, not every source branch or screen.'},indent=2))
jtable='\n'.join(f'| {a} | {b} | {c} |'for a,b,c in journeys)
write('16-full-site-follow-up.md',f"""# Full-site follow-up

The owner requested broader site coverage after the first audit. This authorized extending analysis and reports, not implementing fixes. The same single-agent, artifact-only constraints remained in force.

## Outcome

Added **11 Confirmed findings, OPT-016 through OPT-026**, and extended the existing grounding finding OPT-005 to profile AI/outreach fallback instances. Current total: **26 Confirmed**, P0 {C['P0']}, P1 {C['P1']}, P2 {C['P2']}, P3 {C['P3']}. High confidence {conf['High']}, Medium {conf['Medium']}. Each finding has exactly one primary detail in 03-frontend.md, 08-security.md or 12-design-system.md; no duplicated new finding detail is reproduced here.

Source inventory remains unchanged. Targeted semantic records increased from 79 to **{reviewed} source-like files**, with scopes/excerpts in coverage.json. The working tree's {len(pagepaths)} page entry files and {len(routes)} API route files are enumerated in full-site-coverage.json. Enumeration is not a claim of executing every entry or reading every API catch branch.

## Journey coverage

| Journey | Inspected boundaries | Result / limits |
| --- | --- | --- |
{jtable}

## Validation

The full existing Vitest suite passed: **131 files / 956 tests**, 33.94 seconds reported, with one JSDOM navigation-not-implemented diagnostic. Synthetic probes reproduced reset disclosure/concurrent token writes, accepted active avatar content/response, artificial ATS values, English outreach for AR and a two-hour Cairo datetime round-trip shift. The probes never contacted a database, provider, email service or real account.

No Bosla dev server was listening on the expected local ports; an unrelated process occupied one port. It was not touched. No application server/build/browser was started under the artifact-only constraint. Host Node v23.11.0 remains unsupported by the current manifest. Browser script execution, modal focus behavior, deployed mail/CSP/RLS/WAF and real DB concurrency still require separate runtime validation.

## Next review order

Review OPT-016 (conditional production account takeover) and OPT-007 (tenant relation ownership) first. Then inspect active upload isolation (OPT-019), reset claims (OPT-017), actual draft truth/scoring (OPT-005/OPT-006/OPT-018) and interview scheduling (OPT-021). UI consistency and accessibility fixes have independent, concrete acceptance cases in the backlog.

No fixes, refactors, installs, commits or memory changes were made. final-verification.json verifies the baseline hashes, source references and all report/registry/backlog relationships after this extension.
""")
write('15-strong-model-review.md',"""# Independent stronger-model review

Review this audit skeptically. Reproduce consequential claims, trace callers/guards and reject or revise findings where omitted context rules them out. No independent model was invoked; this is a handoff, not a claim of independent approval. No implementation is authorized by it.

## Minimal context

Read 00-executive-summary.md, findings.jsonl, 16-full-site-follow-up.md and baseline.json. The owner requested full-site expansion after the first 15 findings; the current registry has 26. Findings apply to the recorded dirty working tree, including pre-existing pending features. coverage.json distinguishes mechanical scanning from targeted semantics. Recheck hashes if source has changed since the report.

The full existing suite passed (131 files / 956 tests) on Node v23.11.0, outside manifest >=24.15.0 <25. This does not establish security, browser navigation, real PostgreSQL concurrency or provider factuality.

## First review queue

| IDs | Exact targeted files/ranges | Challenge / acceptance question |
| --- | --- | --- |
| OPT-016 P0 | src/app/actions/password-reset-actions.ts:22-34; src/lib/auth/password-reset.ts:56-102; src/lib/auth/email-verification.ts:78-92; src/lib/email/send-email.ts:26-46 | In production without configured mail, does the unauthenticated response reveal a valid reset capability? Synthetic probe says yes. Check whether deployment enforces mandatory mail configuration independently; never probe real users or print tokens. |
| OPT-007 P0 | src/app/actions/application-actions.ts:86-106; src/lib/db/applications.ts:110-125,163-194,368-397; prisma/schema.prisma:338-368; src/lib/prisma.ts | Can a known foreign posting/resume ID be linked and included, then edited through the owned application? Look for source-missed middleware/constraints or deployment RLS. Use a disposable two-user DB. |
| OPT-019 P1 | src/lib/validations/profile.ts:90-100; src/app/api/profile/avatar/route.ts:28-45,55-72; src/proxy.ts:143-145 | Probe confirms active SVG acceptance and inline same-origin MIME/body, not browser execution. Check isolated direct document navigation and deployed CSP. Ordinary img embedding does not execute SVG scripts; do not conflate those contexts. |
| OPT-017 P1 | src/lib/auth/password-reset.ts:105-132,139-169 | Race two requests using the same unspent token. Does one atomic predicate reject the loser? A transaction grouping unconditional writes does not itself claim the token. Review outstanding token/session policy separately. |
| OPT-005 / OPT-006 P1 | src/hooks/tailor/useTailorStream.ts:19-42; pdfDocument.ts:24-61; useTailorEditor.ts:5-28; useTailorSkills.ts:13-19; src/app/actions/tailor.ts:230-234; src/lib/ai/tailor-prompt.ts:237-263; src/app/actions/profile-ai.ts:73-80,131-135,196-201 | Are synthetic facts/default dates reachable in real export? With two employers and changed bullet counts, do saved/editor/PDF agree? Keep explicit samples and historical-read compatibility. Hook paths abbreviated here are under src/hooks/tailor/. |
| OPT-018 P1 | src/hooks/tailor/useTailorAts.ts:20-41,96-113; src/components/tailor/studio/AtsIssues.tsx:30-45; src/app/actions/ats-engine.ts:117-133 | Does any actual draft evidence justify forced 68/98? Synthetic hook probe reproduces both and auto-added skills. Distinguish a score from an approval or a marketing promise. |
| OPT-021 P1 | src/components/tracker/ApplicationDetailsDrawer.tsx:123-130,146-157; src/lib/db/applications.ts:400-413 | No-op save under Africa/Cairo changes 13:00Z to 11:00Z using the exact expressions. Validate browser local timezone, negative offsets and DST before choosing a date contract. |
| OPT-002 / OPT-011 P1 | src/app/[lang]/career-prep/CareerPrepClient.tsx:136-237; src/app/actions/interview-prep-actions.ts:196-235 | Defer save A, edit B, resolve A: is B retained? Separately race server saves against one revision: exactly one succeeds. Client lifecycle and server atomicity are different issues. |
| OPT-003 P1 | src/app/actions/resume-actions.ts:323-335,389-428,546-556; spec 0006:115-116 | Replay/race append commits. Is deliberate reapplication of APPLIED allowed? Define intent/target/payload replay semantics explicitly. |
| OPT-009 / OPT-008 P1 | src/auth.ts:59-80; src/app/actions/auth.ts:78-101; src/app/api/auth/[...nextauth]/route.ts; src/lib/ai/provider-models.ts:44-71; src/app/actions/provider-settings.ts:242-259; src/lib/ai/provider-client.ts:43-47 | Test the real credentials callback with valid CSRF flow against shared limits. For egress, mock DNS/redirect/mapped IPs and determine hosted versus trusted local deployment; do not ban a valid local Ollama workflow indiscriminately. |

## Site interaction review queue

- OPT-020: src/components/tracker/KanbanCard.tsx:214-223, ApplicationDetailsDrawer.tsx:291-306, src/app/[lang]/tailor/page.tsx:13-35 and useStudioTransport.ts:36-48. Select an older linked resume, not the latest default/intake state. Check owner scope for the new selection parameter.
- OPT-022: src/components/profile/EducationCard.tsx:196-218, ProjectsCard.tsx:223-244, SkillsCard.tsx:220-241. Resolve fetch with 401/500: does state/error actually reconcile? Compare use-experience-list.ts:36-51.
- OPT-023: ProviderCardsContainer.tsx:46-81 and ProviderCard.tsx:41-48,151-163 under src/components/provider-settings/. Activate B while A is active; server exclusivity must match sibling badges.
- OPT-024: src/components/tracker/KanbanContainer.tsx:331-359,379-406,454-479. Fail A after B's update/add/delete succeeds; whole-board rollback must not erase B locally.
- OPT-025: src/components/tracker/ApplicationDetailsDrawer.tsx:48-98. Verify initial focus, containment, background inertness and restoration in EN/AR with an isolated browser. Source has a plain modal div plus Escape listener.
- OPT-026: src/hooks/tailor/useTailorOutreach.ts:8-49. Probe reproduces English for AR. Validate UI locale and content language independently for all variants.

Full relative references and tests for every ID are in findings.jsonl. Source excerpts, not a browser run, support these UI findings.

## Architecture decisions and high regression risk

Canonical experience identity/output must preserve old saved snapshots. Atomic server revisions must be compatible with generation/autosave/manual refresh. Posting identity is ambiguous: same company/title may mean distinct vacancies (OPT-004), so decide that before uniqueness migrations. A shared health owner (OPT-012) must preserve user/profile/language isolation. OPT-001 should reduce mixed responsibilities; mechanically splitting static JSX/PDF/composed primitives can add navigation cost. Modal correction should reuse existing accessible primitives instead of adding another focus system.

Keep the modular monolith and JSMastery specs/workflow. The current PRODUCT.md versus design.md art direction conflict needs owner review, not an opportunistic redesign. Context condensation (OPT-015) has Medium confidence in value; its token savings use character heuristics and depend on client context loading.

## False-positive guards and unresolved work

Legacy ingestion and @fontsource/newsreader remain Likely cleanup candidates only. Framework entry files, declarations, implicit dependencies, PDF font disk paths and type-mediated SCCs are not confirmed dead/runtime cycles. Direct Prisma imports through the singleton are not violations of an invented mandatory repository layer. Centered dialog left-[50%] is not itself a verified RTL bug. The agent has automatic continuation; a one-step server default alone is not a proven broken flow. Dedicated transport tests do stub production mode.

Actual deployed mail configuration, CSP/RLS/WAF/egress, OAuth email trust, forwarded-host recovery URL trust, outstanding reset tokens/session revocation, stream finalization ordering, PDF request/resource constraints, provider grounding and runtime performance remain open. Password reset atomic claims are now OPT-017, not an unresolved hypothesis. No live attacks/accounts, real DB/provider/mail calls or browser script execution occurred.

## Requested independent output

For each consequential ID, accept/reject/revise with evidence and independent severity/confidence. Identify missing guards, overstated mechanisms, migration risks and the smallest acceptance test. Keep conditional deployment risk explicit. Do not automatically approve or implement findings.
""")
# Mark the original generator as historical so it cannot be mistaken for the final report regeneration command.
p=D/'render-reports.py';s=p.read_text();notice='# Historical first-pass generator. Current full-site reports are updated by extend-reports.py; do not overwrite them with this script.\n'
if not s.startswith(notice):p.write_text(notice+s)
p=D/'checkpoint.md';s=p.read_text().split('## Full-site final checkpoint')[0].rstrip();s+=f'''\n\n## Full-site final checkpoint\n\nOwner steering: expand the audit across the full site and add other evidence-backed problems. All original artifact-only, single-agent and no-implementation constraints preserved.\n\nCompleted: the 14 journey categories in full-site-coverage.json, all main page entry categories, profile/API trust traces, account recovery, tracker scheduling/navigation/state, provider exclusivity, ATS truth, Arabic outreach and modal source review. Source semantic records: {reviewed} targeted files; mechanical records: 500. No claim of every file/branch or browser-rendered screen.\n\nNew IDs: OPT-016 through OPT-026 (11). OPT-005 extended without creating duplicate grounding findings. Total 26 Confirmed; P0 {C['P0']}, P1 {C['P1']}, P2 {C['P2']}, P3 {C['P3']}; High confidence {conf['High']}, Medium {conf['Medium']}.\n\nValidation: full existing Vitest suite passed, 131 files / 956 tests (33.94 seconds); one JSDOM navigation-not-implemented diagnostic. Extension probes reproduced conditional reset disclosure, concurrent unconditional token writes, active avatar MIME/body, score floors/forced acceptance, AR-to-English output and Cairo no-op time shift. Existing app/source tests unchanged. Final lint/format/registry/reference/backlog/hash checks are in final-verification.json.\n\nRemaining validation: supported Node >=24.15.0 <25, isolated browser/visual/keyboard and direct-avatar navigation, disposable DB tenant/concurrency tests, actual deployed configuration and provider evaluations. No Bosla server was started or build run. No live security probes or real user data access.\n\nRemaining audit domains: none for this static-first scope. Investigation candidates remain explicitly unresolved rather than silently promoted.\n\nNext: independent stronger-model review of OPT-016 and OPT-007 first, then OPT-019/OPT-017 and candidate truth/scoring/time/persistence findings. Do not execute backlog items in this audit session.\n\nResume context: 00-executive-summary.md, 16-full-site-follow-up.md, findings.jsonl, coverage.json, full-tests.log, extension-probes.log, extension-state-probes.log and final-verification.json. Earlier final checkpoints document the first pass and are superseded by this full-site checkpoint.\n''';write(p.name,s)
# Keep verification metadata aligned with the actually executed full run.
p=D/'verify.py';s=p.read_text().replace("'vitest':'12 files / 93 tests passed; targeted-tests.log'","'vitest':'131 files / 956 tests passed; full-tests.log (original targeted run also passed)' ").replace("'No full test suite or build'","'Full suite passed; no production build'")
s=s.replace("'findings.jsonl','checkpoint.md']","'findings.jsonl','checkpoint.md','16-full-site-follow-up.md']")
s=s.replace("'probes':'in-memory only; probes.log'","'probes':'in-memory only; probes.log, extension-probes.log, extension-state-probes.log'")
p.write_text(s)
print(json.dumps({'total_findings':len(rows),'new_findings':11,'priority':dict(C),'confidence':dict(conf),'targeted_semantic_files':reviewed,'page_entry_files':len(pagepaths),'api_route_files':len(routes)}))
