# Testing and reliability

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
