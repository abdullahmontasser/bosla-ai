# Audit intent and methodology

How might we reduce meaningful engineering risk and agent context cost in Bosla AI without changing its behavior or replacing its established workflow?

The audience is the project owner and an independent stronger reasoning model. Success is a verified inventory, reviewable findings with exact evidence, an ordered backlog, and explicit limits. The owner already approved scope, contextual size exceptions, static-first analysis, architecture recommendations, separate reports, memory preservation and a single agent. These decisions were not reopened.

The recommended direction is the approved sequential domain audit. Alternatives such as a line-count-only cleanup, framework migration, source mutation tests and broad architecture rewrites were excluded because they would reduce evidence quality or violate scope.

Assumptions to validate: deployed database/egress controls may add defenses absent from source; real workload sizes are unknown; current working-tree changes may still be under active development. No assumption about code quality was made based on its author or model.

## Installed methodology

Addy Osmani provenance was confirmed from the installed plugin's `.claude-plugin/plugin.json`, version 0.6.19. There are 26 actual SKILL.md files; exact paths and selection are in skills-discovery.json.

Selected skills: api-and-interface-design, code-review-and-quality, code-simplification, context-engineering, idea-refine, performance-optimization, security-and-hardening, test-driven-development. Idea Refinement validated the problem, audience, constraints and assumptions using the already-approved brief. The one-pager is this file inside the authorized audit directory. No ideation script or unrelated docs/ideas output was created.

The code-review method supplied correctness, readability, architecture, security and performance axes; simplification supplied behavior-preserving and responsibility-based judgment; API design supplied boundaries and atomicity; testing supplied boundary/resource coverage analysis; context engineering supplied progressive disclosure. Skill guidance was used selectively, not as an implementation mandate.

## Instruction conflicts resolved

- The local JSMastery `/audit` skill bootstraps AGENTS files. Its description and ownership rules were inspected to distinguish that workflow from this audit. It was not invoked to write memory: the user's no-memory-edits rule takes precedence.
- Addy review normally asks for a clean PR checkout and suggests source mutation tests. This is explicitly a dirty-working-tree codebase audit, not a PR approval; hashes pin the inspected state. No source mutation, reset, stash or commit was performed.
- Generic skill examples use CLAUDE.md. This repository's AGENTS.md remains canonical; CLAUDE files are existing pointers.
- Idea-refine normally asks more questions and proposes docs/ideas output. The user already supplied the approved intent and authorized this audit directory, so no repeated approval or extra output location was introduced.
- Applicable repository constraints include strict logical spacing, the three-tier token system, singleton Prisma and 120-line TSX rules. The owner authorizes context-aware size exceptions. All raw violations remain visible; static JSX, PDF renderers, tests and composed primitives are not automatically refactoring tasks.

## Reproduction and safety

Only this run directory was written. Shell/AST/probe scripts and compact JSON records are included here. Baseline and final hash comparisons cover tracked and nonignored untracked files present at discovery. Secret values and real user data were not read or printed. Runtime configuration values were not dumped. No network, live database, provider calls, dependency installation or browser session was used.

The static graph includes type imports and reexports and omits dynamic/framework edges. Its SCC and unused signals are hypotheses until semantically checked. Branch counts include nested functions and are syntax heuristics, not cyclomatic complexity. Exact duplicate windows are candidate signals, not refactoring verdicts.
