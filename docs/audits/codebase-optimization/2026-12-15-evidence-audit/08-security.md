# Security

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

Threat model: untrusted clients cross authenticated Server Actions/API boundaries into user-owned records, provider credentials, file parsers and AI egress. External job descriptions/model output cross a separate data-versus-instruction boundary. Assets are candidate facts, account identity, provider keys, and tenant record integrity.

Inspected positive controls: singleton Prisma queries rather than concatenated SQL; AES-GCM with random IV/auth tag; bcrypt credential checks; owned resume/profile reads; masked key presentation; human approval for agent writes; scoped chat storage; escaped untrusted job-description tool output. These observations do not certify the entire application.

No live attacks, real record reads, secret dumps, or network scans were performed. The relation probe uses synthetic data and mocked Prisma. SSRF evidence proves URL-policy gaps, not access to any deployed internal service. Deployment WAF, RLS and egress policies were not supplied.

Open targeted review: OAuth automatic email linking assumes provider email trust; password-reset concurrent consumption is now confirmed as OPT-017; JWT revocation after password reset requires a product policy. File parser resource exhaustion and PDF POST input constraints were not fully analyzed. The remaining investigations are excluded from the confirmed backlog; OPT-017 is already included as a confirmed finding.

Rate counters are process-local. Shared enforcement is recommended as part of OPT-009 when deployment uses multiple instances; the audit does not assume a particular production topology. Dependency advisory freshness was not checked, so no assertion of absence of vulnerable dependencies is made.

## OPT-007: Application creation accepts cross-user relation IDs

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P0       | Confirmed | High       | M      | Medium          | Required              |

**Domain:** Security.

**Evidence references**

- `src/app/actions/application-actions.ts:86-106` (createApplication).
- `src/lib/db/applications.ts:110-125` (existing posting path).
- `src/lib/db/applications.ts:163-194` (application create and relation includes).
- `src/lib/db/applications.ts:368-397` (updateApplicationDetails).
- `prisma/schema.prisma:338-368` (Application relations).

**Observed:** The authenticated server action passes schema-valid IDs directly into dbCreateApplication. The repository checks only duplicate (userId,jobPostingId), not ownership of jobPostingId or tailoredResumeId. Its create result includes rawDescription and outreachMessage. Later details mutation updates the linked job posting by ID alone. Schema FKs reference IDs without a tenant equality constraint. An isolated synthetic Prisma probe confirmed the create path performs no relation ownership query.

**Applicable rule:** docs/architecture/overview.md:72-74 states every mutation/query enforces authenticated tenant isolation; spec 0002 owner scoping.

**Why it matters:** An authenticated user who obtains another record ID can attach it to an owned application. Includes expose fields from that relation, and the owned application then provides a path to edit the foreign job posting.

**Impact:** Cross-tenant confidentiality and integrity violation. P0 is based on the confirmed code path; no live exploitation or real data access was performed, and ID discovery is a prerequisite.

**Recommendation:** Check both referenced records against the authenticated user inside the mutation boundary and verify resume/posting consistency. Keep ownership in downstream write predicates. Consider owner-consistent compound constraints after reviewing existing rows.

**Expected benefit:** Closes a tenant isolation hole and makes relational invariants explicit.

**Validation / acceptance**

- Two-user disposable DB integration test: reject foreign posting, foreign resume and mismatched same-user posting/resume; deny indirect edits; valid owner flows unchanged.

## OPT-008: Ollama endpoint filtering does not establish a safe egress boundary

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | L      | High            | Required              |

**Domain:** Security.

**Evidence references**

- `src/lib/ai/provider-models.ts:44-71` (validateEndpointUrl).
- `src/app/actions/provider-settings.ts:242-259` (Ollama discovery fetch).
- `src/lib/ai/provider-client.ts:43-47` (Ollama baseURL).

**Observed:** Validation checks literal blocked hosts and ports only, with no resolved-address checks. The discovery fetch follows redirects by default. The synthetic URL probe accepts an IPv4-mapped IPv6 metadata address. SDK inference uses the persisted user-supplied endpoint. No network probe was performed.

**Applicable rule:** The validator comment explicitly promises SSRF protection; spec 0004 intentionally supports local Ollama.

**Why it matters:** An allowed hostname can resolve or redirect to a forbidden address. Private/loopback access is intentional for local deployments, but lacks a deployment-owned trust policy in hosted use.

**Impact:** Hosted users can direct requests toward services reachable by the application. Actual reachable services and data exposure depend on deployment egress; this was not measured.

**Recommendation:** Separate trusted local/self-hosted mode from hosted mode. In hosted mode allow operator-approved endpoints, normalize mapped addresses, validate every resolved address and prevent redirect escape; use transport-level pinning or egress filtering. Apply the same policy to discovery and inference.

**Expected benefit:** Preserves local Ollama while making server network access intentional.

**Validation / acceptance**

- No live internal targets: mock DNS/redirects and SDK fetch; reject mapped metadata, redirect and rebinding escapes; explicitly approved local endpoint still works.

## OPT-009: Direct credential authentication bypasses the action-level limiter

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | M      | Medium          | Required              |

**Domain:** Security.

**Evidence references**

- `src/app/actions/auth.ts:78-101` (signInCredentials limiter).
- `src/auth.ts:59-80` (Credentials.authorize).
- `src/app/api/auth/[...nextauth]/route.ts:1-3` (Auth.js GET/POST exports).

**Observed:** Rate limiting wraps signIn in the custom Server Action, but the Credentials authorize callback directly queries user and compares bcrypt without that limiter. The Auth.js route exports handlers.POST. Repository scans found no shared guard at the credentials verification boundary.

**Applicable rule:** The signin action documents max five failed attempts per 15 minutes; architecture describes authentication abuse controls.

**Why it matters:** A caller using the standard Auth.js credential callback and valid CSRF flow need not invoke the custom action. CSRF protection is not an attempt limit.

**Impact:** Password guessing and repeated bcrypt work can bypass the intended control. Deployment WAF protection is unknown.

**Recommendation:** Enforce attempts at the shared verification boundary, with trusted client identity and account/global limits. Avoid double-counting the custom action. For multiple instances, use a shared store rather than the current process-local Map.

**Expected benefit:** Consistent protection regardless of login entry point.

**Validation / acceptance**

- Exercise the actual Auth.js callback with failed credentials, not just the mocked action; both entry points hit the same threshold; test reset, expiry and multi-instance semantics.

<!-- FULL-SITE-FOLLOW-UP -->

# Full-site follow-up findings

## OPT-016: Production password reset exposes a valid reset link when mail is unconfigured

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P0       | Confirmed | High       | S      | Medium          | Required              |

**Domain:** Security.

**Evidence references**

- `src/app/actions/password-reset-actions.ts:22-34` (requestPasswordResetAction).
- `src/lib/auth/password-reset.ts:56-102` (requestPasswordReset).
- `src/lib/auth/email-verification.ts:78-92` (createEmailVerificationToken).
- `src/lib/email/send-email.ts:26-46` (isEmailConfigured / production fallback).

**Observed:** The unauthenticated reset action returns the helper response unchanged. exposePreview is true when NODE_ENV is not production OR email is not configured. Therefore production without RESEND_API_KEY returns previewUrl containing a usable reset token for an existing email. The verification helper has the same condition. An isolated production-mode probe with a synthetic user reproduced the exposed capability and confirmed that its token validates; no token was printed and no real mail/DB call occurred.

**Applicable rule:** Account ownership must be established through the mailbox/reset capability; development previews must not become production authentication bypasses.

**Why it matters:** Missing delivery configuration changes authorization behavior from mailbox proof to disclosing the proof to the requester.

**Impact:** Anyone who knows an existing account email can obtain its reset capability and change its password if the deployment is in this configuration. Email ownership verification can also be bypassed. Actual deployment configuration was not read, so exposure in production is conditional, not claimed observed.

**Recommendation:** Fail closed for production mail misconfiguration. Never return reset/verification capabilities in production regardless of mail configuration. Keep any preview mechanism explicitly development-only and out of production response contracts. Preserve generic anti-enumeration responses and operator-visible delivery/configuration failures.

**Expected benefit:** Removes a conditional account-takeover path and separates developer previews from account security.

**Validation / acceptance**

- Production with mail configured, missing and failing: no token/URL in responses; synthetic mailbox flow works; existing and unknown emails remain indistinguishable to requesters.

## OPT-017: Password reset single-use validation is not an atomic claim

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | M      | Medium          | Required              |

**Domain:** Security.

**Evidence references**

- `src/lib/auth/password-reset.ts:105-132` (verifyPasswordResetToken).
- `src/lib/auth/password-reset.ts:139-169` (resetPasswordWithToken).

**Observed:** A token is checked for usedAt/expiry before async hashing. The transaction then updates the user and token by tokenHash with no unused/unexpired predicate. Two callers can pass verification before either writes. The synthetic repository probe admitted both concurrent requests and two password writes; no PostgreSQL concurrency test was performed.

**Applicable rule:** The helper documents an unspent-token check and invalidation after reset; existing tests cover already-used tokens sequentially.

**Why it matters:** Atomic grouping of writes does not make the earlier authorization check atomic. The second caller may overwrite the password after the first successfully consumed the token.

**Impact:** A nominally one-use reset capability can succeed twice during concurrent use. Possession of a valid token is required; this is separate from OPT-016 disclosure.

**Recommendation:** Claim an unused, unexpired token with one conditional write inside the same transaction as the password change; require exactly one claimed row and roll back on failure. Decide invalidation of other outstanding reset tokens and existing sessions separately.

**Expected benefit:** Enforces the promised single-use capability at the database boundary.

**Validation / acceptance**

- Two simultaneous submissions for one token: exactly one success; expiry between initial read and claim rejected; failed password write rolls the claim back; sequential replay fails.

## OPT-019: Avatar upload accepts active SVG served on the application origin

| Priority | Evidence  | Confidence | Effort | Regression risk | Stronger-model review |
| -------- | --------- | ---------- | ------ | --------------- | --------------------- |
| P1       | Confirmed | High       | M      | Medium          | Required              |

**Domain:** Security.

**Evidence references**

- `src/lib/validations/profile.ts:90-100` (AvatarUpdateInputSchema).
- `src/app/api/profile/avatar/route.ts:28-45` (GET data URI response).
- `src/app/api/profile/avatar/route.ts:55-72` (PATCH avatar validation).
- `src/proxy.ts:143-145` (API matcher exclusion).

**Observed:** The schema permits any data:image/ prefix and checks an approximate size only. It accepts SVG containing script markup. GET trusts the declared MIME and returns decoded bytes inline as image/svg+xml for a user ID; APIs bypass the proxy. The synthetic probe reproduced accepted SVG and a real 200 Response containing script markup, without authentication for a known synthetic user ID. No browser script execution was tested.

**Applicable rule:** Uploads require server validation; client-side canvas/WebP conversion is not a security boundary.

**Why it matters:** An authenticated attacker can bypass the crop UI and persist an active document at a same-origin URL. SVG is inert in a normal img embedding, but direct document navigation creates a stored-script execution surface unless independent deployment controls prevent it.

**Impact:** A victim opening the attacker avatar URL as a document can be exposed to same-origin script behavior. Deployed CSP and actual browser execution remain validation requirements; no claim of a live exploit is made.

**Recommendation:** Allowlist raster MIME types and validate/decode their bytes server-side, ideally re-encode to one raster format. Reject SVG/active content. Serve uploads with suitable isolation and defensive headers. Preserve authorized avatar update and supported OAuth image behavior.

**Expected benefit:** Prevents a client-bypass upload from becoming a same-origin active document.

**Validation / acceptance**

- SVG/script and misleading MIME rejected server-side; valid WebP/PNG/JPEG handled as intended; direct-navigation isolated-browser check and response-header checks; no real user payloads.
