from record import add,checkpoint
add('OPT-005','AI engineering','Production resume drafts silently synthesize candidate facts','P1',[
 ('src/hooks/tailor/useTailorStream.ts',19,42,'useTailorStream'),('src/hooks/tailor/useTailorEditor.ts',5,28,'useTailorEditor'),('src/hooks/tailor/useTailorSkills.ts',13,19,'useTailorSkills'),('src/hooks/tailor/pdfDocument.ts',24,43,'pdfDocument'),('src/hooks/tailor/useTailorPdfConfig.ts',53,69,'handleDownloadPdf')],
 'Absent profile fields trigger hardcoded summary, achievement metrics, skills, contact/location and employment dates. These are state values, not input placeholders. pdfDocument serializes those values and useTailorPdfConfig submits them for export. The audit-only probe confirms a missing employment date becomes 2021.',
 'docs/architecture/overview.md:84-86 and src/lib/ai/tailor-prompt.ts:85-86 require grounded candidate facts.',
 'Missing real data is indistinguishable from factual resume content. The behavior applies outside an explicitly selected sample flow.',
 'A job seeker can export an inaccurate resume, including invented work history or skills. This undermines the main product promise.',
 'Represent missing facts as empty/unknown values. Keep examples behind the explicit sample action and visibly label them. Gate export for fields that truly require confirmation; preserve valid empty sections.',
 'Grounded resume output and fewer hidden fallback branches.','M','High','High',
 ['Empty/new profile must never serialize synthetic achievements, dates, contact values or skills; explicit sample mode remains available; verify EN/AR PDF payloads.'],True)
add('OPT-006','AI engineering','Tailoring loses per-employer bullet provenance','P1',[
 ('src/lib/ai/tailor-prompt.ts',237,263,'createTailoredSnapshot'),('src/hooks/tailor/pdfDocument.ts',35,61,'experiencesPayload'),('src/hooks/tailor/useTailorStream.ts',14,14,'parseTailoredStream')],
 'The model returns a flat bullet list. Snapshot creation slices it according to each original experience bullet count, without experience IDs or count validation. The PDF payload instead assigns the entire flat list to the first employer and keeps original bullets for subsequent employers. Both differences were reproduced with synthetic in-memory probes.',
 'Grounding and behavior-preserving resume snapshot/export contracts; spec 0005 and 0007.',
 'Attribution is inferred from positions rather than carried through the pipeline. Generated counts/reordering can move achievements across companies, and screen, snapshot and PDF can disagree.',
 'Misattributed employment accomplishments and inconsistent saved/exported resumes.',
 'Use a canonical resume draft containing stable experience IDs and per-experience bullets from structured output through editor, persistence and PDF. Validate IDs against the owned source profile. Keep partial streaming display separate from the completed validated draft.',
 'One explicit mapping and reliable provenance across every output.','L','High','High',
 ['Two employers with distinct markers; variable generated counts; missing/unknown IDs; exported PDF payload must match approved saved draft by employer.'],True)
add('OPT-010','AI engineering','Agent history is message-count bounded but not content bounded','P2',[
 ('src/lib/validations/agent.ts',62,79,'AgentRequestSchema'),('src/app/api/agent/route.ts',42,66,'request parsing'),('src/app/api/agent/route.ts',86,108,'history trim and streamText')],
 'Up to 200 loose messages are accepted. Each parts array and its nested text/tool payload are unbounded. Only after req.json and schema validation does the route retain 20 messages. The stream call sets no output-token budget.',
 'Audit objective: predictable AI context/cost and validation at untrusted boundaries.',
 'Counting messages does not cap bytes or model input; one large message or tool result can dominate conversion and provider context. maxDuration=30 is a duration declaration, not a request/token-size bound.',
 'Avoidable provider context errors and variable memory/token consumption. No incurred cost or latency measurement was made.',
 'Validate supported message part shapes and byte/text limits; enforce a whole-request budget before conversion; construct a coherent history within an explicit model-context budget and configure output limits per task.',
 'Predictable request sizes and clearer error handling without changing approved tool permissions.','M','Medium','High',
 ['Oversized text/tool result rejected before model call; valid tool call/result pairs survive truncation; boundary sizes documented and tested.'])
checkpoint('AI engineering','provider client/models; tailor prompts/parser/snapshot; agent tools/prompt/route; chat/approval/storage/adapters; resume extraction; studio stream/editor/skills/PDF hooks','OPT-005, OPT-006, OPT-010','Provider calls and grounding evaluations were not executed. Auto-continuation exists in useAgentChat, so single-step server default is not itself a confirmed defect')
checkpoint('Clean code and simplification','AST function/branch signals; large responsibility excerpts; resume import implementations and barrel; StudioDraft type fan-in; legacy application stage implementation','OPT-001 (primary)','Potential legacy ingestion/export cleanup remains Likely until dynamic references/contract ownership review. No file is called unused based on one search; no auto-splitting static JSX/PDF or test fixtures')
add('OPT-007','Security','Application creation accepts cross-user relation IDs','P0',[
 ('src/app/actions/application-actions.ts',86,106,'createApplication'),('src/lib/db/applications.ts',110,125,'existing posting path'),('src/lib/db/applications.ts',163,194,'application create and relation includes'),('src/lib/db/applications.ts',368,397,'updateApplicationDetails'),('prisma/schema.prisma',338,368,'Application relations')],
 'The authenticated server action passes schema-valid IDs directly into dbCreateApplication. The repository checks only duplicate (userId,jobPostingId), not ownership of jobPostingId or tailoredResumeId. Its create result includes rawDescription and outreachMessage. Later details mutation updates the linked job posting by ID alone. Schema FKs reference IDs without a tenant equality constraint. An isolated synthetic Prisma probe confirmed the create path performs no relation ownership query.',
 'docs/architecture/overview.md:72-74 states every mutation/query enforces authenticated tenant isolation; spec 0002 owner scoping.',
 'An authenticated user who obtains another record ID can attach it to an owned application. Includes expose fields from that relation, and the owned application then provides a path to edit the foreign job posting.',
 'Cross-tenant confidentiality and integrity violation. P0 is based on the confirmed code path; no live exploitation or real data access was performed, and ID discovery is a prerequisite.',
 'Check both referenced records against the authenticated user inside the mutation boundary and verify resume/posting consistency. Keep ownership in downstream write predicates. Consider owner-consistent compound constraints after reviewing existing rows.',
 'Closes a tenant isolation hole and makes relational invariants explicit.','M','Medium','High',
 ['Two-user disposable DB integration test: reject foreign posting, foreign resume and mismatched same-user posting/resume; deny indirect edits; valid owner flows unchanged.'],True)
add('OPT-008','Security','Ollama endpoint filtering does not establish a safe egress boundary','P1',[
 ('src/lib/ai/provider-models.ts',44,71,'validateEndpointUrl'),('src/app/actions/provider-settings.ts',242,259,'Ollama discovery fetch'),('src/lib/ai/provider-client.ts',43,47,'Ollama baseURL')],
 'Validation checks literal blocked hosts and ports only, with no resolved-address checks. The discovery fetch follows redirects by default. The synthetic URL probe accepts an IPv4-mapped IPv6 metadata address. SDK inference uses the persisted user-supplied endpoint. No network probe was performed.',
 'The validator comment explicitly promises SSRF protection; spec 0004 intentionally supports local Ollama.',
 'An allowed hostname can resolve or redirect to a forbidden address. Private/loopback access is intentional for local deployments, but lacks a deployment-owned trust policy in hosted use.',
 'Hosted users can direct requests toward services reachable by the application. Actual reachable services and data exposure depend on deployment egress; this was not measured.',
 'Separate trusted local/self-hosted mode from hosted mode. In hosted mode allow operator-approved endpoints, normalize mapped addresses, validate every resolved address and prevent redirect escape; use transport-level pinning or egress filtering. Apply the same policy to discovery and inference.',
 'Preserves local Ollama while making server network access intentional.','L','High','High',
 ['No live internal targets: mock DNS/redirects and SDK fetch; reject mapped metadata, redirect and rebinding escapes; explicitly approved local endpoint still works.'],True)
add('OPT-009','Security','Direct credential authentication bypasses the action-level limiter','P1',[
 ('src/app/actions/auth.ts',78,101,'signInCredentials limiter'),('src/auth.ts',59,80,'Credentials.authorize'),('src/app/api/auth/[...nextauth]/route.ts',1,3,'Auth.js GET/POST exports')],
 'Rate limiting wraps signIn in the custom Server Action, but the Credentials authorize callback directly queries user and compares bcrypt without that limiter. The Auth.js route exports handlers.POST. Repository scans found no shared guard at the credentials verification boundary.',
 'The signin action documents max five failed attempts per 15 minutes; architecture describes authentication abuse controls.',
 'A caller using the standard Auth.js credential callback and valid CSRF flow need not invoke the custom action. CSRF protection is not an attempt limit.',
 'Password guessing and repeated bcrypt work can bypass the intended control. Deployment WAF protection is unknown.',
 'Enforce attempts at the shared verification boundary, with trusted client identity and account/global limits. Avoid double-counting the custom action. For multiple instances, use a shared store rather than the current process-local Map.',
 'Consistent protection regardless of login entry point.','M','Medium','High',
 ['Exercise the actual Auth.js callback with failed credentials, not just the mocked action; both entry points hit the same threshold; test reset, expiry and multi-instance semantics.'],True)
checkpoint('Security','auth/actions/Auth.js route; crypto implementation; password reset; provider endpoint policy; app relation ownership; user-scoped tools/actions; proxy headers; PDF/API owner checks','OPT-007, OPT-008, OPT-009','Password-reset claim race and OAuth auto-link trust require independent follow-up. Process-local rate limiting is known deployment limitation, included in OPT-009 recommendation. No live security probes')
