# Components context

Follow the shared rules in [AGENTS.md](../../AGENTS.md), including the 120-line UI rule, hook separation, compound components, hairline dividers, logical CSS and the design system. Use [design.md](../../design.md) for visual decisions.

## UI conventions

- Preserve keyboard focus visibility with the shared focus-ring utilities.
- Mirror directional icons with `RtlIcon` or the existing RTL rotation utilities. Keep symmetrical icons such as checks, clocks and search unrotated.
- Use `line-mask` for animated heading reveals so Arabic hamza and tashkeel remain visible.
- Prefer the Radix-based primitives in `ui/` for accessible dialogs, menus and composition. Use `Surface`, `SplitWorkbench` and `WorkbenchSection` for the corresponding layouts.
- Keep component tests beside their implementations.

## Agent interactions

Use the shared `AgentCopilotDrawer`, `AgentToolStepBadge`, `HitlApprovalBanner` and `MemoryFactPill` primitives with `useAgentChat`. Workbench adapters live in `src/hooks/agent/`; approved writes use authenticated server actions in `src/app/actions/agent-actions.ts`. See the [agent hooks context](../hooks/agent/AGENTS.md) for persistence and approval rules.

## Navigation

- `ui/` contains shared primitives, theme and locale controls, and agent UI.
- `workspace/`, `auth/` and `landing/` contain navigation, account access and public pages.
- `profile/` and `health/` contain candidate profile and resume health interfaces.
- `tailor/`, `ats/`, `outreach/` and `interview-prep/` contain resume tailoring and career preparation interfaces.
- `tracker/` contains the application board, filters and details drawer.
- Capture desktop, tablet and mobile RTL parity with `scripts/visual-qa.sh` when visual QA is needed. Keep landing work aligned with `design.md`.

## Relevant specs

- [0003. Design System and Bilingual UI Foundation](../../docs/specs/0003-design-system-and-bilingual-ui/index.md)
- [0007. ATS resume engine and PDF export](../../docs/specs/0007-ats-resume-engine-pdf-export/index.md)
- [0008. Career outreach and interview prep](../../docs/specs/0008-career-outreach-and-interview-prep/index.md)
- [0009. Job application kanban tracker](../../docs/specs/0009-job-application-kanban-tracker/index.md)
- [0010. Public showcase and landing page](../../docs/specs/0010-public-showcase-and-landing-page/index.md)
- [0011. Account access and workspace shell](../../docs/specs/0011-account-access-and-workspace-shell/index.md)
- [0012. Palette unification and landing refinement](../../docs/specs/0012-palette-unification-and-landing-refinement/index.md)
- [0013. Candidate profile and photo management](../../docs/specs/0013-candidate-profile-and-photo-management/index.md)
- [0014. Base resume health audit and improvement](../../docs/specs/0014-base-resume-health-audit/index.md)
- [0015. Streamlined tailor studio and outreach](../../docs/specs/0015-streamlined-tailor-studio-and-outreach/index.md)
- [0017. Three-tier tokens and editorial primitives](../../docs/specs/0017-three-tier-tokens-and-editorial-primitives/index.md)
- [0018. Agentic UI foundation and tool calling](../../docs/specs/0018-agentic-ui-foundation-and-tool-calling/index.md)

- [0019. Tailor studio monolith deconstruction](../../docs/specs/0019-tailor-studio-deconstruction/index.md)
- [0020. Candidate profile and ingestion clean code](../../docs/specs/0020-profile-ingestion-cleanup/index.md)
- [0021. Design system showcase and visual QA](../../docs/specs/0021-design-system-showcase/index.md)
