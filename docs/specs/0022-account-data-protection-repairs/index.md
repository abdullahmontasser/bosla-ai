# 0022. Account and data protection repairs

**Date**: 2026-12-15
**Status**: In Progress

## Summary

This plan protects account recovery, keeps private tracker records within the account that owns them, and limits what uploaded pictures and AI settings can make the server do. It uses the existing application and database. The first two slices protect account email and tracker records through their normal entry points.

## Structure

- [Account email and sign in](0022-account-email-sign-in.md) covers recovery, verification, session revocation and credential limits.
- [Tracker ownership](0022-tracker-ownership.md) covers application relations and records created before the repair.
- [Avatar handling](0022-avatar-handling.md) covers image upload, existing avatars and public image responses.
- [Ollama access](0022-ollama-access.md) covers the deployment network boundary, discovery and inference.

## Requirements

Users should be able to recover their accounts privately, work with their own records, and use supported pictures and providers through the existing product flows. Each criterion maps to feature 24 in the project scope.

- **AC-1** · OPT-016 and Astra. Reset and verification requests disclose no link or account existence. Both kinds of mail use the configured origin, supported locale and safe rendered HTML. Delivery failure gives the requester the same acknowledgement as successful submission and produces redacted operator evidence.
- **AC-2** · OPT-017. Exactly one eligible reset can commit per recovery event. Expired or consumed links fail, a failed password update leaves the capability eligible for retry, and a committed reset revokes earlier sessions and the other outstanding reset links for that account.
- **AC-3** · OPT-007. Tracker actions accept only the account's own posting and a matching resume. Existing invalid links expose no private fields and grant no indirect write access. Ordinary creation, editing, moving and deletion continue to work.
- **AC-4** · OPT-019. The server accepts supported raster images and rejects unsafe or malformed input. Public avatar reads return safe raster content or an error, including on direct navigation. Supported OAuth photos remain available for browser display.
- **AC-5** · OPT-009. Both credentials entry points share the same admission policy and state across instances. Concurrent requests respect the limits before password lookup or hashing, and temporary blocks expire.
- **AC-6** · OPT-008. Only a deployment approved Ollama destination can receive discovery or inference traffic. A disabled or incompatible setting makes no provider request. The approved local workflow and cloud providers still work.
- **AC-7** · Verification mail. Visiting a verification link leaves account state untouched. Explicit confirmation consumes the link and verifies only its intended address, together in one transaction.

## Decision

Repair the existing endpoints and centralize their trust decisions in the server functions that perform the work. Use Auth.js, Prisma, PostgreSQL, Resend and the existing AI SDK. Use the version of Sharp resolved by the repository lockfile as a direct runtime dependency for raster decoding and encoding.

**Implementation skills** · [Next.js App Router](../../../.agents/skills/nextjs-app-router-patterns/SKILL.md) · [Prisma Client API](../../../.agents/skills/prisma-client-api/SKILL.md) · [AI SDK](../../../.agents/skills/ai-sdk/SKILL.md). Use the Next.js and AI SDK documentation bundled with the installed versions.

## Shared design

Private actions use the effective server session as the source of account identity. A client identifier is a request to operate on a record, never proof of ownership. Account email recipients come from the current account record after matching a normalized address. Provider destinations come from deployment configuration. Public avatar lookup is an explicit public surface and reveals only an image.

Use comparable client outcomes for unknown and unauthorized records. Give operators low cardinality outcomes such as mail unavailable, invalid avatar and provider unavailable. Avoid raw mail payloads, provider errors, links, credentials, full account identifiers and IP addresses in logs and test output. Handle account email and resume data as personal information. The repository design establishes no separate regulatory requirements for this feature.

## Build plan

Follow Tracer Bullet. Each slice exercises its actual entry point, data boundary and user result on disposable infrastructure before the next slice builds on it.

1. **Private recovery.** Trace forgot password from the localized form through the action, the synthetic mailbox and reset submission. Remove preview fields from both mail actions and forms, wire the shared link builder, verify email on explicit submission, add transactional reset and verification claims and enforce session revocation. Verify Arabic and English requests, delivery failure and concurrent consumption before the account cutover. Covers **AC-1**, **AC-2**, **AC-7**.
2. **Tracker isolation.** Trace creation from the tracker action to PostgreSQL and back to the board, starting with one valid card and one denied relation. Apply the same relation checks to legacy and current reads and writes, including Copilot moves, then verify recovery behavior for historical records. Covers **AC-3**.
3. **Raster avatars and sign in admission.** Trace an existing avatar crop through PATCH, storage and direct GET navigation. Apply the same raster policy to old data and preserve direct OAuth images. In a separate vertical change, trace one normal credential attempt through the Auth.js handler and PostgreSQL, then add shared concurrent limits and UI error mapping. Covers **AC-4**, **AC-5**.
4. **Ollama access.** Trace a configured local fixture through provider settings, model discovery and actual SDK inference using one guarded transport. Pass old settings through the same policy, and verify cloud routing. Covers **AC-6**.
5. **Release evidence.** Repeat the child test matrices in an isolated deployment with synthetic accounts, an email sink and a mock Ollama server. Run type checking, lint, formatting, Vitest and the production build on the repository Node version. Save pass or fail results for **AC-1** through **AC-7**, the migration and the required deployment configuration.

## Migration plan

Use additive schema changes for the account session version, reset address snapshot and shared rate counters. Tracker ownership and avatar filtering take effect for older rows at read time. The Ollama policy reads old settings through the new boundary. The child plans cover handling each kind of existing data.

1. Apply the additive migrations before the account slice, which uses the same rate counters later used by sign in. Rehearse on a disposable copy and record aggregate counts of invalid tracker links and unsafe avatar records. Verify mail delivery, cache configuration and trusted ingress before exposing the associated slice.
2. During the account cutover, take old account action and verification instances out of service and drain their work. With mail actions unavailable, mark all still unused reset rows used and remove the older raw app verification rows once. Bring up patched instances only, then accept new requests. People with a link issued before cutover can request a new one.
3. Drain old tracker writers before detaching invalid optional resume links. Purge shared avatar caches at the avatar cutover. Use the new image URL for app generated references. Validate normal flows and denial outcomes after each slice.

Prefer rolling forward with the boundary intact. If a slice fails, take the affected surface out of service at trusted ingress until a patched build is ready. Keep the additive schema in place. Invalidate any new tokens if repeating the account cutover, and document the new request window. Existing browser caches can retain old avatar responses until they expire, so record cache headers and the shared cache purge at release.

## Consequences

Resend and a valid public origin become operational prerequisites for account email. Recovery submission is an acknowledgement of the request, and email delivery may require retry. Successful password reset signs the account out of existing sessions. Unsafe legacy avatars fall back to initials, and installations using a custom Ollama endpoint need an operator approved destination and explicit reselection.

## Follow-up

- Record the evidence and operator actions during the GA verify, test, review and documentation steps in feature 24.
- Track any policy change for OAuth email based account linking separately. Existing linked accounts stay usable, and this repair makes reset session revocation apply to OAuth entry points.

## Rationale

See [rationale.md](rationale.md) for the options and evidence behind the plan.
