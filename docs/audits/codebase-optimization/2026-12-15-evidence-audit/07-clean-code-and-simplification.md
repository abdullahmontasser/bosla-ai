# Clean code and simplification

This is a read-only working-tree assessment, including pre-existing uncommitted changes. Detailed findings appear once in their primary domain report; the registry is `findings.jsonl`. Cross-domain IDs are references, not additional findings.

OPT-001 contains the actionable responsibility-based decomposition recommendation. OPT-002 and OPT-012 are stronger simplification opportunities than generic file splitting: one save lifecycle and one refresh owner remove repeated branches and competing state authorities.

The recent tailor extraction meets the small-view intent, but many files still depend on the same aggregate draft. Do not mistake relocated line counts for eliminated complexity. Keep cohesive static leaves together where an extra file would add navigation without reducing responsibility. No immediate consolidation task is justified without a concrete caller/change scenario.

Likely cleanup candidate, not an implementation task: src/components/resume/ResumeIngestionContainer.tsx and ResumeReviewWorkbench.tsx are exported through src/components/resume/index.ts, with source references confined to that legacy cluster and tests in the static graph. The active profile path uses ImportResumeModal and its new review views. Verify dynamic imports, external consumers and retained spec contracts before consolidating or retiring the older implementation. It is not confirmed unused.

src/lib/db/applications.ts also retains a legacy updateApplicationStage implementation with different appliedAt semantics from updateApplicationStatusAndOrder. It is still referenced by tests; merging it requires deciding the intended status history behavior. Do not call it dead or delete it merely to reduce lines.

The 61 duplicate windows and zero-inbound candidates are recorded in machine artifacts. Repeated schema/copy shapes, test fixtures and sensible presentational patterns do not automatically merit shared abstractions. No wrappers or dependencies were removed.
