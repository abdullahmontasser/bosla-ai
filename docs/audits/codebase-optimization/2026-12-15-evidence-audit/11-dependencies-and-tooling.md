# Dependencies and tooling

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

The manifest declares 57 combined production/dev dependencies. package-lock.json is the installation boundary; dependencies were not installed, removed, upgraded or audited against a remote advisory service. No new tool was installed. TypeScript AST analysis used the already installed compiler.

Existing tools cover lint, formatting, types, unit/component tests and browser QA. No dedicated unused-export or full runtime cycle analyzer was found; the included AST scanner explicitly omits dynamic imports and framework discovery. Do not treat it as an equivalent to a complete bundler graph.

A wider textual scan found no non-manifest @fontsource/newsreader reference, while src/lib/fonts.ts uses next/font/google for Newsreader. This is a Likely removal candidate requiring a build/PDF asset-resolution check before a task is authorized. By contrast @fontsource/geist-sans and @fontsource/ibm-plex-sans-arabic are used by PDF filesystem paths. react-dom, @types/* and @vitest/coverage-v8 can have implicit runtime/compiler/tooling uses even with no source string matches. No dependency is classified confirmed unused from a search miss.

The current host Node v23.11.0 does not satisfy engines >=24.15.0 <25; .nvmrc selects 24. Existing checks passed but need supported-runtime reproduction. README/runbook disagreement is OPT-014. ESLint has 16 source warnings (unused variables and two exhaustive-dependency warnings); generic warning cleanup is low priority compared with ownership and persistence correctness. No source edits were made to clear warnings.

The new audit CJS helpers carry a require-import lint exception local to these standalone scripts; the final full lint includes them and passes. The initial failed audit-helper lint result remains retained for transparency.
