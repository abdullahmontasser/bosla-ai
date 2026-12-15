# Repository inventory

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

## Baseline and scope

Discovery enumerated 822 existing files using git ls-files --cached --others --exclude-standard, including pending feature changes. HEAD and the original status/hashes are in baseline.json. Deleted tracked files are absent from source counts. No Git cleanup was performed.

Source-like inventory is precisely files beneath src/, prisma/ and scripts/ with .ts, .tsx, .js, .mjs, .css, .prisma, .sql or .sh extensions. Totals: **500 files / 79,461 lines**; production **369 / 56,818**, tests **131 / 22,643**. There are 199 production TSX files and 74 exceed 120 lines. Translation data is separate: 2 JSON dictionaries / 844 lines. Source plus translation data is therefore 502 files / 80,305 lines. Markdown is separately measured: 81 project documents / 702,803 UTF-8 bytes at baseline.

Excluded from ordinary source comparisons: node_modules, .next, dist/build/out, Git internals, lockfiles, binary/media/font assets, scratch/QA, vendored .agents skill assets and generated Prisma/Next/TS cache files. Prisma migrations and seed code are first-party reviewed categories, separately identifiable in the inventory. The lockfile and installed plugin metadata were inspected only for tooling/provenance context. No dependency directory size is represented as application complexity.

## Stack and map

One Next.js App Router application; manifest declares Next 16.5.1, React 19.3.0, AI SDK 7, Prisma 6, Auth.js v5 beta, PostgreSQL 16, Tailwind v4 and Vitest 5. These are manifest observations, not claims about upstream compatibility. No separate workspace manifests or competing root lockfiles were found. Server pages/actions/routes call domain helpers and the singleton at src/lib/prisma.ts; client islands own interactive forms/streaming.

Rules: root AGENTS.md, src/components/AGENTS.md, src/hooks/agent/AGENTS.md. CLAUDE.md files point to their sibling AGENTS.md. Project memory: docs/scope/, 21 numbered spec directories, docs/architecture/, design.md, PRODUCT.md and README.md. No separate function line limit was found in applicable AGENTS instructions; the explicit 120-line rule applies to TSX. Skill defaults do not silently create a project function-size policy.

## Files by type

| Extension | Files | Lines  |
| --------- | ----- | ------ |
| `.css`    | 1     | 386    |
| `.mjs`    | 1     | 95     |
| `.prisma` | 1     | 438    |
| `.sh`     | 1     | 5      |
| `.sql`    | 10    | 504    |
| `.ts`     | 229   | 34,527 |
| `.tsx`    | 257   | 43,506 |

## Files by domain

| Domain                                   | Files | Lines |
| ---------------------------------------- | ----- | ----- |
| `prisma`                                 | 12    | 1,263 |
| `scripts`                                | 2     | 100   |
| `src`                                    | 9     | 1,448 |
| `src/app/[lang]`                         | 24    | 3,635 |
| `src/app/actions`                        | 29    | 7,814 |
| `src/app/api`                            | 22    | 2,974 |
| `src/app/globals.css`                    | 1     | 386   |
| `src/components/ats`                     | 11    | 1,578 |
| `src/components/auth`                    | 8     | 1,834 |
| `src/components/design-system`           | 8     | 541   |
| `src/components/health`                  | 16    | 3,128 |
| `src/components/interview-prep`          | 6     | 1,469 |
| `src/components/landing`                 | 21    | 4,038 |
| `src/components/outreach`                | 5     | 1,005 |
| `src/components/profile`                 | 34    | 7,265 |
| `src/components/provider-settings`       | 6     | 953   |
| `src/components/resume`                  | 5     | 1,953 |
| `src/components/tailor`                  | 81    | 8,640 |
| `src/components/theme-provider.test.tsx` | 1     | 49    |
| `src/components/theme-provider.tsx`      | 1     | 18    |
| `src/components/tracker`                 | 10    | 2,654 |
| `src/components/ui`                      | 28    | 3,896 |
| `src/components/workspace`               | 10    | 1,647 |
| `src/hooks/agent`                        | 10    | 969   |
| `src/hooks/profile`                      | 7     | 607   |
| `src/hooks/tailor`                       | 26    | 2,301 |
| `src/hooks/use-agent-chat.test.ts`       | 1     | 525   |
| `src/hooks/use-agent-chat.ts`            | 1     | 204   |
| `src/lib/agent-chat-storage.ts`          | 1     | 14    |
| `src/lib/ai`                             | 17    | 2,388 |
| `src/lib/ats`                            | 2     | 587   |
| `src/lib/auth`                           | 10    | 876   |
| `src/lib/crypto.test.ts`                 | 1     | 78    |
| `src/lib/crypto.ts`                      | 1     | 82    |
| `src/lib/db`                             | 18    | 3,910 |
| `src/lib/email`                          | 2     | 366   |
| `src/lib/fixtures`                       | 1     | 100   |
| `src/lib/fonts.ts`                       | 1     | 36    |
| `src/lib/health`                         | 4     | 1,961 |
| `src/lib/i18n`                           | 5     | 457   |
| `src/lib/kanban-utils.test.ts`           | 1     | 98    |
| `src/lib/kanban-utils.ts`                | 1     | 97    |
| `src/lib/parsing`                        | 2     | 388   |
| `src/lib/pdf`                            | 9     | 1,777 |
| `src/lib/prisma.test.ts`                 | 1     | 49    |
| `src/lib/prisma.ts`                      | 1     | 9     |
| `src/lib/skills`                         | 1     | 79    |
| `src/lib/telemetry`                      | 3     | 295   |
| `src/lib/text`                           | 4     | 241   |
| `src/lib/utils.ts`                       | 1     | 6     |
| `src/lib/validations`                    | 18    | 2,673 |

## Largest files

| File                                              | Lines | Category   |
| ------------------------------------------------- | ----- | ---------- |
| `src/components/resume/ResumeReviewWorkbench.tsx` | 1,048 | Production |
| `src/app/[lang]/career-prep/CareerPrepClient.tsx` | 1,023 | Production |
| `src/app/actions/resume-health.ts`                | 952   | Production |
| `src/lib/health/rules.ts`                         | 940   | Production |
| `src/components/profile/ProfileHub.tsx`           | 923   | Production |
| `src/lib/pdf/AtsResumeDocument.tsx`               | 862   | Production |
| `src/components/profile/SkillsCard.tsx`           | 834   | Production |
| `src/app/api/profile/profile-api.test.ts`         | 729   | Test       |
| `src/components/landing/content.ts`               | 717   | Production |
| `src/lib/db/profiles.ts`                          | 670   | Production |
| `src/components/auth/AuthForm.tsx`                | 655   | Production |
| `src/components/tracker/KanbanContainer.tsx`      | 633   | Production |
| `src/app/actions/resume-health.test.ts`           | 629   | Test       |
| `src/actions/resume-actions.test.ts`              | 622   | Test       |
| `src/components/profile/ProjectsCard.tsx`         | 616   | Production |

Large static copy, schema validation catalogs and PDF layout are different from mixed asynchronous UI responsibility. OPT-001 prioritizes the latter. See static-analysis.json for 70 ranked function signals. CareerPrepClient has 156 counted branch syntax nodes across nested closures; SkillsCard 135, ProfileHub 125 and ResumeReviewWorkbench 109. These are not measured runtime costs or standardized complexity scores.

## Dependency and repetition signals

AST import/export analysis covered 486 TS/TSX files. Top recorded inbound references include button (76), auth (58), i18n types (55), Prisma singleton (55) and StudioDraft (52). Values include tests and type references, so they do not measure shipped bundle edges. High fan-in for auth and Prisma is expected centralization, not an abstraction defect.

One SCC spans profile import views and the useResumeImport hook; inspection shows type-only dependencies crossing the component/hook boundary. It is not a confirmed runtime cycle. No circular-dependency remediation task was created.

There are 61 exact normalized 10-line duplicate windows across production TS/TSX, with overlaps not consolidated (duplicate-signals.json). This is a reproducible candidate count, not 61 independent duplicate implementations. Zero-inbound and no-text-reference candidates remain in static-analysis.json/signals.json; Next route roots, scripts, type declarations and implicit tool dependencies must not be classified as dead from those signals.

## Validation

TypeScript passed with incremental writes disabled. Final full ESLint passed with 0 errors / 16 warnings. Initial lint included three audit-script require-style errors; the audit scripts now declare their standalone Node context and the full check was rerun. Source warnings are preserved. Initial targeted tests: 12 files / 93 cases passed. Follow-up full suite: 131 files / 956 tests passed; see full-tests.log. Host Node v23.11.0 is outside manifest >=24.15.0 <25, so supported-runtime validation remains open.

## Raw TSX policy exceedances

This table is a measured rule inventory, not an instruction to split every file. Test files are excluded; the PDF renderer is included but merits an explicit contextual exception review.

| File                                                         | Lines |
| ------------------------------------------------------------ | ----- |
| `src/components/resume/ResumeReviewWorkbench.tsx`            | 1048  |
| `src/app/[lang]/career-prep/CareerPrepClient.tsx`            | 1023  |
| `src/components/profile/ProfileHub.tsx`                      | 923   |
| `src/lib/pdf/AtsResumeDocument.tsx`                          | 862   |
| `src/components/profile/SkillsCard.tsx`                      | 834   |
| `src/components/auth/AuthForm.tsx`                           | 655   |
| `src/components/tracker/KanbanContainer.tsx`                 | 633   |
| `src/components/profile/ProjectsCard.tsx`                    | 616   |
| `src/components/tracker/ApplicationDetailsDrawer.tsx`        | 613   |
| `src/components/landing/StoryPanels.tsx`                     | 606   |
| `src/components/ui/agent-copilot-drawer.tsx`                 | 604   |
| `src/components/workspace/WorkspaceSidebarClient.tsx`        | 557   |
| `src/components/profile/EducationCard.tsx`                   | 531   |
| `src/components/outreach/OutreachWorkbench.tsx`              | 488   |
| `src/components/health/SectionHealthRecommendations.tsx`     | 482   |
| `src/components/interview-prep/RehearsalStudio.tsx`          | 482   |
| `src/components/health/InteractiveAuditModal.tsx`            | 478   |
| `src/components/interview-prep/StarQuestionCard.tsx`         | 463   |
| `src/components/profile/AvatarCropModal.tsx`                 | 454   |
| `src/components/profile/IdentityCard.tsx`                    | 435   |
| `src/components/provider-settings/ProviderCard.tsx`          | 425   |
| `src/components/landing/ProductStory.tsx`                    | 411   |
| `src/components/landing/Hero.tsx`                            | 400   |
| `src/components/health/HealthAuditSurface.tsx`               | 377   |
| `src/components/tailor/ExperienceForm.tsx`                   | 372   |
| `src/components/resume/ResumeUploadDropzone.tsx`             | 371   |
| `src/components/tailor/TemplatePreviewModal.tsx`             | 363   |
| `src/components/tailor/TailorCalibrationModal.tsx`           | 347   |
| `src/components/auth/ResetPasswordForm.tsx`                  | 339   |
| `src/components/ui/split-workbench.tsx`                      | 317   |
| `src/components/workspace/WorkspaceSettingsMenu.tsx`         | 307   |
| `src/components/tailor/LiveTailorStream.tsx`                 | 296   |
| `src/components/health/HealthScoreGauge.tsx`                 | 288   |
| `src/components/tracker/KanbanCard.tsx`                      | 276   |
| `src/components/ui/memory-fact-pill.tsx`                     | 274   |
| `src/components/health/HealthProfileCardClient.tsx`          | 272   |
| `src/components/profile/BulletAiFixModal.tsx`                | 271   |
| `src/components/ats/AtsWorkbench.tsx`                        | 268   |
| `src/components/tracker/QuickAddApplicationModal.tsx`        | 236   |
| `src/components/ats/AtsScoreCard.tsx`                        | 234   |
| `src/components/profile/ConnectedAccountsCard.tsx`           | 222   |
| `src/components/landing/Features.tsx`                        | 219   |
| `src/components/profile/ProfileOverviewCard.tsx`             | 219   |
| `src/components/workspace/AccountMenu.tsx`                   | 218   |
| `src/components/tailor/BeforeAfterComparison.tsx`            | 216   |
| `src/components/outreach/OutreachCard.tsx`                   | 205   |
| `src/components/tailor/TailoredHistoryDrawer.tsx`            | 205   |
| `src/app/[lang]/career-prep/print/page.tsx`                  | 203   |
| `src/components/ui/hitl-approval-banner.tsx`                 | 194   |
| `src/components/tailor/JobPostingForm.tsx`                   | 193   |
| `src/components/ui/agent-tool-step-badge.tsx`                | 193   |
| `src/components/tailor/OutreachAccordion.tsx`                | 190   |
| `src/app/[lang]/profile/page.tsx`                            | 183   |
| `src/components/interview-prep/TargetJobDrawer.tsx`          | 183   |
| `src/components/tracker/KanbanToolbar.tsx`                   | 182   |
| `src/components/ui/workbench-section.tsx`                    | 164   |
| `src/components/outreach/ConnectionNoteEditor.tsx`           | 161   |
| `src/components/tailor/SignInCard.tsx`                       | 161   |
| `src/components/ats/SkillsGapCard.tsx`                       | 158   |
| `src/components/auth/ForgotPasswordForm.tsx`                 | 156   |
| `src/components/provider-settings/ProviderSwitcher.tsx`      | 155   |
| `src/components/tailor/TailorStudioContent.tsx`              | 151   |
| `src/components/auth/VerifyEmailCard.tsx`                    | 149   |
| `src/components/tailor/TailorActionBar.tsx`                  | 149   |
| `src/components/landing/FinalCta.tsx`                        | 147   |
| `src/components/interview-prep/InterviewerQuestionsList.tsx` | 137   |
| `src/components/ats/PdfExportButton.tsx`                     | 136   |
| `src/components/ats/XyzBulletList.tsx`                       | 136   |
| `src/components/tracker/KanbanColumn.tsx`                    | 136   |
| `src/components/auth/AuthScreen.tsx`                         | 130   |
| `src/components/health/HealthSuggestionCard.tsx`             | 130   |
| `src/components/landing/HowItWorks.tsx`                      | 126   |
| `src/app/[lang]/reset-password/page.tsx`                     | 123   |
| `src/components/health/ResumeHealthPanel.tsx`                | 122   |

## Coverage record

coverage.json records mechanical versus semantic coverage for every source-like file. Mechanical coverage includes sizes/imports/exports/signals; semantic review is targeted and frequently excerpt-only. All domains were assessed, but not every function/specification was read. Dictionary values, all migrations and every test assertion were not exhaustively semantically reviewed.
