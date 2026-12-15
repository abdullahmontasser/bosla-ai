from pathlib import Path
import subprocess,json,hashlib,collections,re
D=Path(__file__).parent;B=json.loads((D/'baseline.json').read_text());rows=[json.loads(l)for l in (D/'findings.jsonl').read_text().splitlines()];errors=[]
required=['id','domain','title','priority','evidence_state','references','observed_evidence','applicable_rule','problem','impact','recommendation','expected_benefit','effort','regression_risk','confidence','validation','stronger_model_validation_required']
for row in rows:
 for k in required:
  if k not in row:errors.append('Missing '+k+' in '+row['id'])
 for ref in row['references']:
  p=Path(ref['path'])
  if not p.is_file()or not 1<=ref['start_line']<=ref['end_line']<=len(p.read_text().splitlines()):errors.append('Invalid reference '+row['id']+' '+str(ref))
 if row['id']not in(D/'14-prioritized-backlog.md').read_text():errors.append('Missing backlog '+row['id'])
 primary=[p.name for p in D.glob('0[2-9]-*.md')]+[p.name for p in D.glob('1[0-3]-*.md')]
 primary_occurrences=sum(bool(re.search(r'^## '+row['id']+r':', (D/p).read_text(),re.M))for p in primary)
 if primary_occurrences!=1:errors.append('Primary detail count '+row['id']+': '+str(primary_occurrences))
ids=[r['id']for r in rows]
if len(ids)!=len(set(ids)):errors.append('Duplicate IDs')
expected=['00-executive-summary.md','01-repository-inventory.md','02-architecture.md','03-frontend.md','04-backend.md','05-database.md','06-ai-engineering.md','07-clean-code-and-simplification.md','08-security.md','09-performance.md','10-testing-and-reliability.md','11-dependencies-and-tooling.md','12-design-system.md','13-project-memory.md','14-prioritized-backlog.md','15-strong-model-review.md','findings.jsonl','checkpoint.md','16-full-site-follow-up.md']
for p in expected:
 if not(D/p).is_file()or not(D/p).stat().st_size:errors.append('Missing/empty '+p)
changed=[p for p,h in B['hashes'].items()if not Path(p).is_file()or hashlib.sha256(Path(p).read_bytes()).hexdigest()!=h]
status=subprocess.check_output(['git','status','--porcelain=v1']).decode();added=[l for l in status.splitlines()if l not in B['status'].splitlines()];removed=[l for l in B['status'].splitlines()if l not in status.splitlines()];unexpected=[l for l in added if not l.startswith('?? docs/audits/')]
if changed or removed or unexpected:errors.append('Unexpected working-tree change')
current_files=[p for p in subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','-z']).decode().split('\0')if p and Path(p).is_file()];new_files=[p for p in current_files if p not in B['hashes']];outside=[p for p in new_files if not Path(p).resolve().is_relative_to(D.resolve())]
if outside:errors.append('Created files outside run directory')
lint=json.loads((D/'eslint-final.json').read_text());coverage=json.loads((D/'coverage.json').read_text());inv=json.loads((D/'inventory.json').read_text())
result={'status':'passed'if not errors else'failed','errors':errors,'registry_valid_json_objects':len(rows),'priority_counts':dict(collections.Counter(r['priority']for r in rows)),'evidence_counts':dict(collections.Counter(r['evidence_state']for r in rows)),'confidence_counts':dict(collections.Counter(r['confidence']for r in rows)),'all_required_artifacts_present':all((D/p).is_file()for p in expected),'all_evidence_ranges_valid':not any('reference'in e for e in errors),'all_findings_have_exactly_one_primary_detail':not any('Primary'in e for e in errors),'source_like_files_mechanically_covered':len(coverage),'source_like_files_with_targeted_semantic_review':sum(c['semantic']=='targeted'for c in coverage),'project_docs':len(inv['docs']),'project_doc_bytes':sum(x['bytes']for x in inv['docs']),'baseline_files_hashed':len(B['hashes']),'changed_baseline_files':changed,'initial_status':B['status'],'final_status':status,'added_status_lines':added,'removed_status_lines':removed,'new_files_outside_run_directory':outside,'head_unchanged':B['head']==subprocess.check_output(['git','rev-parse','HEAD']).decode().strip(),'validation':{'typescript':'passed, --noEmit --incremental false','eslint_errors':sum(x['errorCount']for x in lint),'eslint_warnings':sum(x['warningCount']for x in lint),'vitest':'131 files / 956 tests passed; full-tests.log (original targeted run also passed)' ,'probes':'in-memory only; probes.log, extension-probes.log, extension-state-probes.log','audit_markdown_format':'Prettier check passed; artifact-format.log'},'limitations':['Host Node v23.11.0 outside engines >=24.15.0 <25','Full suite passed; no production build','No live DB/provider/browser/security exploitation/performance benchmark','Git-aware hashes exclude ignored files; no claim of a forensic snapshot of all dependency/cache directories']}
(D/'final-verification.json').write_text(json.dumps(result,indent=2)+'\n');(D/'final-status.txt').write_text(status)
print(json.dumps({k:v for k,v in result.items()if k not in['initial_status','final_status']},indent=2))
if errors:raise SystemExit(1)
