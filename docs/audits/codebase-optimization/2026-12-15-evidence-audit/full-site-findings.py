from record import add,checkpoint
add('OPT-016','Security','Production password reset exposes a valid reset link when mail is unconfigured','P0',[
 ('src/app/actions/password-reset-actions.ts',22,34,'requestPasswordResetAction'),('src/lib/auth/password-reset.ts',56,102,'requestPasswordReset'),('src/lib/auth/email-verification.ts',78,92,'createEmailVerificationToken'),('src/lib/email/send-email.ts',26,46,'isEmailConfigured / production fallback')],
 'The unauthenticated reset action returns the helper response unchanged. exposePreview is true when NODE_ENV is not production OR email is not configured. Therefore production without RESEND_API_KEY returns previewUrl containing a usable reset token for an existing email. The verification helper has the same condition. An isolated production-mode probe with a synthetic user reproduced the exposed capability and confirmed that its token validates; no token was printed and no real mail/DB call occurred.',
 'Account ownership must be established through the mailbox/reset capability; development previews must not become production authentication bypasses.',
 'Missing delivery configuration changes authorization behavior from mailbox proof to disclosing the proof to the requester.',
 'Anyone who knows an existing account email can obtain its reset capability and change its password if the deployment is in this configuration. Email ownership verification can also be bypassed. Actual deployment configuration was not read, so exposure in production is conditional, not claimed observed.',
 'Fail closed for production mail misconfiguration. Never return reset/verification capabilities in production regardless of mail configuration. Keep any preview mechanism explicitly development-only and out of production response contracts. Preserve generic anti-enumeration responses and operator-visible delivery/configuration failures.',
 'Removes a conditional account-takeover path and separates developer previews from account security.','S','Medium','High',
 ['Production with mail configured, missing and failing: no token/URL in responses; synthetic mailbox flow works; existing and unknown emails remain indistinguishable to requesters.'],True)
add('OPT-017','Security','Password reset single-use validation is not an atomic claim','P1',[
 ('src/lib/auth/password-reset.ts',105,132,'verifyPasswordResetToken'),('src/lib/auth/password-reset.ts',139,169,'resetPasswordWithToken')],
 'A token is checked for usedAt/expiry before async hashing. The transaction then updates the user and token by tokenHash with no unused/unexpired predicate. Two callers can pass verification before either writes. The synthetic repository probe admitted both concurrent requests and two password writes; no PostgreSQL concurrency test was performed.',
 'The helper documents an unspent-token check and invalidation after reset; existing tests cover already-used tokens sequentially.',
 'Atomic grouping of writes does not make the earlier authorization check atomic. The second caller may overwrite the password after the first successfully consumed the token.',
 'A nominally one-use reset capability can succeed twice during concurrent use. Possession of a valid token is required; this is separate from OPT-016 disclosure.',
 'Claim an unused, unexpired token with one conditional write inside the same transaction as the password change; require exactly one claimed row and roll back on failure. Decide invalidation of other outstanding reset tokens and existing sessions separately.',
 'Enforces the promised single-use capability at the database boundary.','M','Medium','High',
 ['Two simultaneous submissions for one token: exactly one success; expiry between initial read and claim rejected; failed password write rolls the claim back; sequential replay fails.'],True)
add('OPT-018','Frontend','Studio ATS scores have an artificial floor and a hardcoded verified result','P1',[
 ('src/hooks/tailor/useTailorAts.ts',20,41,'handleAcceptAllAtsFixes / score initialization'),('src/hooks/tailor/useTailorAts.ts',96,113,'computed score clamp'),('src/components/tailor/studio/AtsIssues.tsx',30,45,'Accept & Apply All'),('src/app/actions/ats-engine.ts',117,133,'canonical deterministic scoring')],
 'The studio starts with fallback 84, clamps computed scores to at least 68, and sets 98 on accept-all while appending every skill gap to candidate skills. It also labels those changes verified. A real-hook probe using a synthetic React state adapter reproduced score 68 for empty content and 98 plus an unverified skill after accept-all. A separate server scoring implementation already exists.',
 'PRODUCT.md requires evidence-based real-time ATS scoring and candidate truth; spec 0007 defines deterministic scoring.',
 'Displayed confidence is partly a presentation constant and an acceptance event rather than evidence of the resume matching the job. Adding requested skills is not proof the candidate has them. Subsequent recalculation can replace 98 with a different result.',
 'Misleading application-readiness feedback and unearned skills in the draft/PDF. Users cannot reconcile studio versus persisted ATS results.',
 'Use one canonical deterministic scorer over the actual draft, with a pending/unknown state where necessary. Approval should apply individually supported edits and recalculate, never set a promised percentage. Require explicit factual confirmation before adding a skill.',
 'Truthful, explainable scores and fewer conflicting scoring authorities.','M','High','High',
 ['Empty/mismatched content can score below 68; accepting UI fixes does not force 98; client/persisted scorer parity on EN/AR fixtures; unconfirmed job keywords never become claimed skills.'],True)
add('OPT-019','Security','Avatar upload accepts active SVG served on the application origin','P1',[
 ('src/lib/validations/profile.ts',90,100,'AvatarUpdateInputSchema'),('src/app/api/profile/avatar/route.ts',28,45,'GET data URI response'),('src/app/api/profile/avatar/route.ts',55,72,'PATCH avatar validation'),('src/proxy.ts',143,145,'API matcher exclusion')],
 'The schema permits any data:image/ prefix and checks an approximate size only. It accepts SVG containing script markup. GET trusts the declared MIME and returns decoded bytes inline as image/svg+xml for a user ID; APIs bypass the proxy. The synthetic probe reproduced accepted SVG and a real 200 Response containing script markup, without authentication for a known synthetic user ID. No browser script execution was tested.',
 'Uploads require server validation; client-side canvas/WebP conversion is not a security boundary.',
 'An authenticated attacker can bypass the crop UI and persist an active document at a same-origin URL. SVG is inert in a normal img embedding, but direct document navigation creates a stored-script execution surface unless independent deployment controls prevent it.',
 'A victim opening the attacker avatar URL as a document can be exposed to same-origin script behavior. Deployed CSP and actual browser execution remain validation requirements; no claim of a live exploit is made.',
 'Allowlist raster MIME types and validate/decode their bytes server-side, ideally re-encode to one raster format. Reject SVG/active content. Serve uploads with suitable isolation and defensive headers. Preserve authorized avatar update and supported OAuth image behavior.',
 'Prevents a client-bypass upload from becoming a same-origin active document.','M','Medium','High',
 ['SVG/script and misleading MIME rejected server-side; valid WebP/PNG/JPEG handled as intended; direct-navigation isolated-browser check and response-header checks; no real user payloads.'],True)
add('OPT-020','Frontend','Tracker resume links do not select the linked resume','P2',[
 ('src/components/tracker/KanbanCard.tsx',214,223,'linked resume URL'),('src/components/tracker/ApplicationDetailsDrawer.tsx',291,306,'linked resume navigation'),('src/app/[lang]/tailor/page.tsx',13,35,'TailorStudioPage search parameters'),('src/hooks/tailor/useStudioTransport.ts',36,48,'production initial state')],
 'Tracker links include ?resumeId=<linked ID>. TailorStudioPage only consumes resumeLang and requests getTailorStudioInitialData(language), which loads the latest completed resume. Production transport starts IDLE rather than selecting a requested record. No reader of resumeId was found in this page-to-container path.',
 'Tracker links promise navigation to the connected tailored resume, preserving record identity across workbenches.',
 'The URL carries selection state that the destination ignores.',
 'Opening a card resume can land on the intake/latest context instead of that application\'s draft, inviting editing/exporting the wrong resume.',
 'Define one supported resume selection parameter, resolve it through an authenticated owner-scoped lookup, and pass the selected snapshot into a record-keyed studio session. Handle missing/unowned IDs explicitly.',
 'Working cross-workbench navigation with explicit record identity.','M','Medium','High',
 ['Two owned resumes: open the older linked one from tracker and assert that exact record; unknown/foreign IDs never select data; preserve resume language and back navigation.'])
add('OPT-021','Frontend','Saving tracker details shifts interview time outside UTC','P1',[
 ('src/components/tracker/ApplicationDetailsDrawer.tsx',123,130,'datetime-local initialization'),('src/components/tracker/ApplicationDetailsDrawer.tsx',146,157,'datetime-local serialization'),('src/lib/db/applications.ts',400,413,'interviewDate persistence')],
 'The datetime-local value is initialized from toISOString().slice(0,16), which produces UTC clock fields. On save new Date(value) interprets those timezone-less fields in the browser timezone, then converts to UTC. Replaying the exact expressions with TZ=Africa/Cairo changed synthetic 13:00Z to 11:00Z without an edit.',
 'Tracker interview scheduling must preserve the recorded instant when unrelated fields are edited.',
 'UTC display fields and local-input parsing use different timezone models, so an unchanged form is not a round trip.',
 'Interview appointments can silently move by the user timezone offset each time details are saved.',
 'Convert the stored instant to local wall-clock fields for datetime-local and parse the same timezone on save, or use an explicit timezone contract end-to-end. Preserve the instant when the date field is unchanged.',
 'Accurate interview schedules and stable save behavior.','S','Medium','High',
 ['No-op save preserves the instant in UTC, Africa/Cairo and a negative-offset zone; deliberate edits serialize correctly; include DST boundaries for supported locales.'])
add('OPT-022','Frontend','Profile reorder failures remain displayed as successful moves','P2',[
 ('src/components/profile/EducationCard.tsx',196,218,'handleReorder'),('src/components/profile/ProjectsCard.tsx',223,244,'handleReorder'),('src/components/profile/SkillsCard.tsx',220,241,'handleReorder'),('src/hooks/profile/use-experience-list.ts',36,57,'existing checked response/rollback pattern')],
 'Education/project/skill reordering updates parent state and then awaits fetch without testing response.ok. Catch only logs network errors and does not restore prior state. HTTP 401/500 resolve fetch, so neither errors nor rollback occur. The newer experience hook explicitly checks response.ok and rolls back.',
 'Profile mutations must report persistence failure and preserve trustworthy ordering; existing experience implementation establishes the intended behavior.',
 'Optimistic display is treated as confirmed persisted order even when the request is rejected.',
 'The order changes back on reload and users receive no actionable failure feedback.',
 'Use the checked persistence/rollback lifecycle already present in the experience hook for the other collections. Scope rollback to the current operation and show localized errors; avoid introducing a generic form framework.',
 'Consistent truthful ordering across profile sections.','S','Medium','High',
 ['Return HTTP 500/401 and reject the network promise: show localized failure and restore/order-refresh correctly; success survives reload; overlapping moves do not roll back newer data.'])
add('OPT-023','Frontend','Provider activation badges are never synchronized across sibling cards','P2',[
 ('src/components/provider-settings/ProviderCardsContainer.tsx',46,83,'loadConfigs and ProviderCard mapping'),('src/components/provider-settings/ProviderCard.tsx',41,48,'local isActive state'),('src/components/provider-settings/ProviderCard.tsx',151,163,'handleSetActive'),('src/app/actions/provider-settings.ts',376,393,'exclusive provider activation transaction')],
 'The container does not pass onUpdated to cards. Each card stores isActive from initialState once, and activating one only sets its own isActive=true. Server activation deactivates every other provider in a transaction. No sibling state refresh is triggered.',
 'Provider UI must accurately represent the single active provider used by AI requests.',
 'Exclusive server state is copied into independent local flags without a shared update owner.',
 'Two providers can appear active, or first-save activation can appear inactive, while requests use a different actual server selection.',
 'Let the container own and refresh the canonical provider list after save/activate/delete, and render card activation from that state. Preserve in-progress key/model inputs separately from activation flags.',
 'Accurate provider selection and one owner for exclusive state.','S','Low','High',
 ['Activate B while A is active: only B remains marked active and the request factory uses B; first save and deleting the active provider reflect authoritative state.'])
add('OPT-024','Frontend','Failed tracker moves restore an obsolete whole-board snapshot','P2',[
 ('src/components/tracker/KanbanContainer.tsx',331,359,'drag move rollback'),('src/components/tracker/KanbanContainer.tsx',379,406,'quick status rollback'),('src/components/tracker/KanbanContainer.tsx',454,479,'independent detail/delete updates')],
 'Move/status handlers capture [...cards] before awaiting a server action, then setCards(previousCards) on failure. Other cards can be updated, added, deleted or changed by Copilot while that request is pending. There is no operation-wide lock or per-record rollback predicate.',
 'Optimistic mutations must preserve unrelated successful updates and reconcile with persisted state.',
 'Rolling back a single failed operation replaces the entire current board with the state before unrelated operations.',
 'Successful card updates can disappear from the UI until reload, and deleted cards can reappear locally. Persisted DB changes are not themselves rolled back by this client code.',
 'Use per-card/request-scoped reconciliation or re-fetch authoritative state. Guard responses by operation identity; avoid whole-board snapshot restoration when operations can overlap.',
 'Isolated rollback and a UI that reflects independent successful mutations.','M','Medium','High',
 ['Defer move A; complete detail update/add/delete B; reject A; assert B remains correct. Also race two operations on one card and preserve the latest acknowledged state.'])
add('OPT-025','Design system','Tracker modal drawer has no focus containment or restoration','P2',[
 ('src/components/tracker/ApplicationDetailsDrawer.tsx',48,82,'drawer open and Escape handling'),('src/components/tracker/ApplicationDetailsDrawer.tsx',85,98,'drawer content mount')],
 'The drawer uses plain div role=dialog aria-modal=true. Its only open lifecycle is a window Escape listener. It has no focus movement, focus trap, inert background, focus restoration or shared Radix Dialog/Drawer primitive. No surrounding parent focus manager was found in KanbanContainer.',
 'PRODUCT.md: full keyboard operability; src/components/AGENTS.md: accessible shared primitives and preserved focus behavior.',
 'ARIA modal semantics do not enforce keyboard modality. Focus can remain on the underlying card and Tab can continue into the board while it is visually blocked.',
 'Keyboard/screen-reader users can operate obscured background controls or have difficulty locating the opened details form.',
 'Build this drawer with the existing accessible Dialog/Drawer primitive, preserving its visual layout, logical positioning and Escape behavior. Restore focus to the launching control after close.',
 'Consistent keyboard modality and less bespoke overlay lifecycle code.','M','Medium','High',
 ['In EN/AR: open by keyboard, verify initial focus, Tab/Shift+Tab containment, Escape close and focus restoration; background controls are inaccessible while modal.'],True)
add('OPT-026','Frontend','Arabic resume outreach is generated from English-only templates','P2',[
 ('src/hooks/tailor/useTailorOutreach.ts',8,15,'ignored language context'),('src/hooks/tailor/useTailorOutreach.ts',30,49,'outreach templates'),('src/components/tailor/studio/OutreachStep.tsx',19,27,'active outreach views')],
 'The active studio hook only destructures profile, company and role; it never consumes lang or language. All three tones and message variants are English literals, while the surrounding controls localize to Arabic. A real-hook probe with language=AR and lang=ar returned English connection-note and email text.',
 'Bilingual first; spec 0015 outreach and the separate UI/content-language contract.',
 'Arabic content selection cannot affect the generated outreach language.',
 'Arabic-speaking candidates must manually translate outreach despite an Arabic resume workflow.',
 'Generate/select outreach using the explicit content language, independent of UI locale. Reuse the existing bilingual outreach prompt/service contract where appropriate, preserving candidate grounding. Do not turn deterministic template selection into an extra model call solely for translation.',
 'Correct bilingual output with one explicit content-language authority.','M','Medium','High',
 ['UI EN/content AR and UI AR/content EN produce the selected content language for all tones and variants; preserve grounded facts and LinkedIn length constraints.'])
checkpoint('Full-site authentication batch','public account pages; reset/verification actions; email transport; token verification/reset; synthetic production capability and concurrency probes','OPT-016, OPT-017','No real account token or email configuration accessed; deployed mail configuration unknown')
checkpoint('Full-site workspace batch','tracker card/drawer/board mutations; profile collection reorder; provider cards; studio ATS/outreach/history/navigation; core route entry points; PDF POST; avatar/API validation','OPT-018 through OPT-026','Browser rendering not executed; synthetic probes prove score/language/time expressions and active avatar response, not deployed browser exploitation')
