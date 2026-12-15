# Verification: Agentic UI foundation and tool calling

Updated 2026-12-15.

## Automated checks

| Check                                         | Result                                   |
| --------------------------------------------- | ---------------------------------------- |
| `npm test`                                    | 121 files and 925 tests passed           |
| `npm run typecheck`                           | Passed                                   |
| `npm run lint`                                | Passed with 32 existing warnings         |
| `npm run build`                               | Passed with local Google Fonts responses |
| `npm ci --dry-run --offline --ignore-scripts` | Passed with Node engine warnings         |

The production build used a local font response fixture because the environment could not reach Google Fonts. The normal network-backed font build was not verified here. Node 23 was used for testing and reports engine warnings from dependencies. Use a supported Node version for installation and deployment.

## Acceptance scenarios

| Criterion | Evidence                                                                                                                                                                                                       |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-1      | Drawer tests cover desktop non modal focus, mobile modal backdrop, direction propagation, and the RTL and LTR slide property. CSS assertions cover the `translate3d` animation.                                |
| AC-2      | Badge tests cover the five states, frozen approval timer, retry, localization, and directional icon mirroring.                                                                                                 |
| AC-3      | Banner and chat tests cover snapshots, announcements, approval, rejection, multiple proposals, stale snapshots, and entity guards. Adapter tests cover optimistic updates and restoration after failed writes. |
| AC-4      | Pill, memory hook, and action tests cover editing, validation, source metadata, failed saves, and profile persistence.                                                                                         |
| AC-5      | Tool and action tests cover user scoping, client resolved mutations, input validation, and untrusted job descriptions. The API route provides authentication, rate limiting, and message pruning.              |
| AC-6      | Regression tests exercise each listed behavior. The targeted V8 run measured 82.23% line coverage across the five primary files. This is not a claim of 100% source coverage.                                  |

## Browser and database checks

Using an isolated PostgreSQL database and a local mock model, the English desktop flows were checked in the browser.

- The design system showcase proposed and applied a local sample change.
- The Tracker proposed a stage change. Approval updated the board and the stored application. An accepted memory fact was stored in the profile.
- The Tailor Studio proposed a summary edit. Approval updated the workbench and the stored summary and snapshot.

Arabic direction and mobile dialog behavior were checked in component tests. A real provider and a manual mobile browser session were not tested.

## Deployment

Apply the new `20261215000000_add_profile_career_memory` migration with the project Prisma deployment process before running the updated application. Persistent agent audit logging remains a future follow-up.
