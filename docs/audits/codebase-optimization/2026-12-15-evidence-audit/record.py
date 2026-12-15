from pathlib import Path
import json
D=Path(__file__).parent
F=D/'findings.jsonl'
def add(id,domain,title,priority,refs,evidence,rule,problem,impact,recommendation,benefit,effort,risk,confidence,tests,strong=False,state='Confirmed'):
 f=dict(id=id,domain=domain,title=title,priority=priority,evidence_state=state,references=[dict(path=p,start_line=s,end_line=e,symbol=y)for p,s,e,y in refs],observed_evidence=evidence,applicable_rule=rule,problem=problem,impact=impact,recommendation=recommendation,expected_benefit=benefit,effort=effort,regression_risk=risk,confidence=confidence,validation=tests,stronger_model_validation_required=strong)
 old=[json.loads(l)for l in F.read_text().splitlines()]if F.exists()else[]
 old=[x for x in old if x['id']!=id]+[f];F.write_text(''.join(json.dumps(x,ensure_ascii=False)+'\n'for x in old))
def checkpoint(domain,files,ids,pending):
 p=D/'checkpoint.md'
 with p.open('a')as f:f.write('\n## '+domain+' checkpoint\n\nCompleted: '+domain+'.\n\nInspected: '+files+'.\n\nFinding IDs: '+ids+'.\n\nPending: '+pending+'.\n\nValidation: AST inventory completed; tsc --noEmit --incremental false passed. ESLint baseline rerun excluding audit artifacts. No source edits.\n')
if __name__=='__main__':
 add('OPT-001','Frontend','Large interactive screens mix persistence, orchestration and rendering','P2',[
 ('src/components/profile/ProfileHub.tsx',86,207,'ProfileHub'),('src/app/[lang]/career-prep/CareerPrepClient.tsx',73,237,'CareerPrepClient'),('src/components/resume/ResumeReviewWorkbench.tsx',59,220,'ResumeReviewWorkbench')],
 'ProfileHub owns five editable collections, health actions, browser events and fetches. CareerPrepClient owns debounce/save/rollback/generation and a large view. ResumeReviewWorkbench embeds collection mutation handlers. Production TSX files over 120 lines: 74, listed in inventory.json.',
 'AGENTS.md: 120-line UI rule and logic separation; src/components/AGENTS.md: layout shell, presentational leaf, dedicated custom hook.',
 'These inspected files require understanding network lifecycle, domain state and JSX together; the evidence is responsibility mixing, not just size.',
 'Riskier changes to profile, ingestion and prep; broad component tests must mock orchestration.',
 'Extract domain lifecycle hooks and cohesive section views incrementally. Keep leaf props narrow. Review composed primitive/PDF and static JSX exceptions individually; do not split all 74 mechanically.',
 'Smaller change surfaces and direct lifecycle testing, while preserving bilingual/accessibility contracts.','L','High','High',
 ['Keep current component tests; add record switching, delayed responses and failed persistence tests before extraction. Preserve keyboard and RTL behavior.'],True)
 checkpoint('Architecture','root/nested instructions; overview; scope; static import graph; singleton; tailor composition; profile import type graph','OPT-001 (shared frontend evidence)','Graph SCC contains type-only imports, not a proven runtime cycle. No architecture migration warranted; feature-specific slices remain appropriate')
 add('OPT-002','Frontend','Career prep autosave can overwrite edits with an older response','P1',[
 ('src/app/[lang]/career-prep/CareerPrepClient.tsx',136,231,'flushAutosave / triggerDebouncedAutosave')],
 'A save timer sets autosaveTimerRef=null before awaiting saveInterviewPrepAction; every success writes res.data into payload and latestPayloadRef. New edits while that request is pending can schedule another save, then be replaced when the older response resolves. flushAutosave only waits when a timer still exists.',
 'Preserve draft edits and feature contracts; docs/specs/0016-career-prep-star-hub/index.md.',
 'Timer presence is treated as the entire save lifecycle, leaving in-flight requests untracked and responses unversioned.',
 'Typed interview answers may disappear or be saved against a stale revision; selecting another job can proceed while a previous save is pending.',
 'Use one dedicated autosave hook with dirty generation, in-flight tracking and a serialized save/flush operation. Apply returned metadata only to the matching draft generation and resume.',
 'Reliable edits, one persistence path and fewer repeated status branches.','M','High','High',
 ['Use deferred action promises: edit A, start save, edit B, resolve A, assert B survives; select another resume while request is pending; failure preserves dirty draft.'],True)
 checkpoint('Frontend','ProfileHub:1-240; CareerPrepClient:65-250; ResumeReviewWorkbench:50-220; extracted studio/import hooks and views','OPT-001, OPT-002','Other oversized screens mechanically inventoried; no claim of full semantic review of every view')
 add('OPT-003','Backend','Resume import commits can be replayed after being applied','P1',[
 ('src/app/actions/resume-actions.ts',323,335,'commitParsedResumeAction'),('src/app/actions/resume-actions.ts',389,428,'experience append'),('src/app/actions/resume-actions.ts',546,556,'APPLIED status update')],
 'The action verifies record ownership but never requires an eligible status. It applies append/replace operations and unconditionally marks the same parsed ID APPLIED at the end. UI locking in useResumeImport only prevents duplicate requests within that mounted session.',
 'docs/specs/0006-resume-parsing-and-ingestion/index.md: reviewed atomic import; parsed resume lifecycle.',
 'A repeated successful request or concurrent delivery can append the same experiences/projects again or reapply replace data.',
 'Duplicate profile history or overwriting later profile edits after a retry.',
 'Claim the eligible parsed record atomically in the transaction and define replay semantics tied to target profile and reviewed payload. Return the prior result for the same applied intent, or reject repeat application explicitly.',
 'Safe retries and an explicit import lifecycle.','M','Medium','High',
 ['Replay an append commit with the same parsed ID and assert one application; race two deliveries; failed transaction must leave the intent retryable.'],True)
 checkpoint('Backend','tailor API; PDF API GET; application actions; resume parse/commit action; validation schemas and repository callers','OPT-003','Continue security review of application relation ownership and provider endpoints; no live requests or database writes')
 add('OPT-004','Database','Job posting deduplication is not atomic','P2',[
 ('src/lib/db/job-postings.ts',108,160,'upsertJobPosting'),('prisma/schema.prisma',288,311,'JobPosting')],
 'upsertJobPosting performs case-insensitive findFirst followed by create when absent. The model has no corresponding owner/title/company unique key. Two concurrent tailor requests can both create a posting.',
 'src/app/api/tailor/route.ts:82 explicitly promises deduplication by user, title and company.',
 'The read/create sequence does not enforce its named deduplication invariant.',
 'Duplicate roles, split resume history and inconsistent tracker identity; no measured query latency claim.',
 'First decide whether same company/role represents one posting or separate vacancies. If one, persist a normalized deduplication key with an owner-scoped unique constraint and atomic upsert. If vacancies differ, use a true posting identity instead.',
 'Deterministic identity and fewer race-related duplicates.','M','High','High',
 ['Concurrent same-key requests yield one posting; different users remain independent; distinct vacancy behavior approved before migration.'],True)
 checkpoint('Database','Prisma schema models and indexes; db profiles CRUD; job postings; tailored resumes; applications; parsed commit transaction','OPT-004','No PostgreSQL execution, EXPLAIN or workload benchmark. Tenant relation ownership is tracked in security batch')
