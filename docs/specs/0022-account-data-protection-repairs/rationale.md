# Rationale for account and data protection repairs

## Context

Feature 24 records six confirmed findings about account email, token claims, credentials, tracker relationships, avatars and Ollama. It also records the Astra finding on how the language value enters account email HTML. You can trace the scope to [the original finding list](../../audits/codebase-optimization/2026-12-15-evidence-audit/14-prioritized-backlog.md) and the [security evidence](../../audits/codebase-optimization/2026-12-15-evidence-audit/08-security.md).

The current app has two paths into credentials authentication, uses Auth.js JWT sessions, sends account mail through Resend, and runs Prisma against PostgreSQL. The app already uses public avatars and local Ollama. Past deployments may contain data and browser caches accepted by the old rules. The evidence is from repository review and synthetic probes. The current hosted mail, network and edge configuration need verification during delivery.

## Options considered

1. **Repair existing boundaries.** Keep current product flows and put decisions where the server checks credentials, writes data or opens a connection. PostgreSQL provides shared state and the deployment owns its mail origin and network destination. This adds database work during sign in and session reads, and it narrows Ollama configuration. The basis is the current project stack and OWASP guidance on account recovery, authentication, image handling and network access.
2. **Install separate identity, mail and network services.** A managed identity product, durable mail queue and network gateway can centralize operations and provide stronger delivery guarantees. They add migration, configuration and outage paths before the current findings can close. The basis is the externally managed identity option considered in the existing stack design.
3. **Patch each visible form and keep existing service contracts.** This is fast to deploy and changes very little for users. An application action, Auth.js callback and background caller can enter the system through different paths. Browser validation cannot enforce the database or outbound connection invariant. The basis is the repository audit's separate entry points and observed boundary gaps.

## Rationale

Choose the first option. Reuse the existing framework and database across all slices. The tracker data model can keep its foreign keys because the application repository explicitly owns relation authorization and the legacy projections. One approved Ollama service gives local deployments a working path without giving users control over connections from the server.

Account email and tenant data are the two highest priority slices in the backlog. A request acknowledges receipt and email delivery occurs afterward, so account lookup and provider timing stay off the public request path. Mail can be retried by the requester after a provider or process failure. Password reset commits only alongside consumption and session revocation. Reuse bcrypt so existing password hashes keep working.

Make the distinction between image display and file serving explicit in the interfaces. Browser display of external OAuth pictures is separate from same origin avatar delivery. The raster encoder gives that delivery a uniform format and strips embedded metadata.

## Review and verification boundary

Auto mode used the linked scope and audit as the requirements source and retained the existing stack. A fresh context adversarial review challenged account binding, old JWTs, overlapping resend and login operations, legacy tracker projections, image work limits and the SDK transport. The child designs incorporate the actionable findings. Cross model review was skipped in auto mode.

Repository references and installed package docs guided this plan. The current local `origin/main` reference had zero commits ahead of the work branch. A remote refresh was unavailable in this environment.

## References

- [Stack and architecture](../0001-stack-and-architecture/index.md), [data model](../0002-data-model/index.md), [provider configuration](../0004-ai-provider-configuration/index.md), [tracker](../0009-job-application-kanban-tracker/index.md), [account access](../0011-account-access-and-workspace-shell/index.md) and [profile photos](../0013-candidate-profile-and-photo-management/index.md) describe the product contracts this plan builds on.
- [OWASP account recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) supports uniform requests, expiring single use capabilities, trusted origins and referrer control.
- [OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) supports shared account throttling and considering deliberate lockouts.
- [OWASP network request guidance](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) supports an allowlist, disabled redirects and network policy.
- [OWASP file upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) supports raster content validation, bounded decoding and rewriting.
