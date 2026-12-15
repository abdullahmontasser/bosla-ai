# Tracker ownership

## Summary

An application card can show and edit a job posting only if both belong to the signed in account. An attached resume must belong to the same account and describe the same posting. This slice covers **AC-3** in the [repair plan](index.md).

## Design

Keep `Application.userId` and its required relation to `JobPosting`. Keep the optional `TailoredResume` relation, the existing uniqueness on account plus posting, and the current deletion behavior for valid relations. Treat account ownership and the resume's posting identity as immutable after creation. Verify every writer in the repository, including generation and fixture paths, respects that invariant. Account deletion and relation deletion continue to use the database foreign keys.

| Action                          | Input and actor                                                                    | Values and outcomes                                                                                                                                                                                                        |
| ------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tracker list, board and detail  | Session account and existing filters or application id                             | Posting fields from the owned posting. Resume summary from an owned resume for the same posting. Order and notes from the owned application. Missing and denied detail use the same unavailable result.                    |
| Create from an existing posting | Session account, candidate posting id, optional resume id and existing form fields | Posting resolved by id and account. Resume resolved by id, account and posting. Duplicate uses the existing duplicate outcome for that owned posting. Missing, foreign or mismatched relations use one unavailable result. |
| Quick add                       | Session account and existing posting form fields                                   | New posting and application with ownership from the session and ids from the database. A supplied resume id is rejected because a new posting has no earlier resume.                                                       |
| Edit, order and stage actions   | Session account and existing detail or ordering inputs                             | Updated fields on the owned card. Posting updates require the actor's ownership in the write predicate. Any returned related fields use the list visibility rules.                                                         |
| Delete                          | Session account and candidate application id                                       | Delete only the application matching id and owner. The operation still works on a legacy card whose relations cannot be shown.                                                                                             |

Place the invariants in `src/lib/db/applications.ts` and reuse them for `application-actions.ts`, the tracker page, the legacy status helper and `moveAgentApplication`. Apply reciprocal visibility rules to related application and resume includes in `getJobPostingById` and counts in `getJobPostingsByUser` in `job-postings.ts`. A posting view can include only related rows with the posting's owner and id. Keep the order and stage policy in the existing tracker workflow.

Use one transaction for relation checks, posting edits and application mutation. For create, a failed association or insert rolls back a newly created posting. Use Prisma's serializable transaction isolation for create and linked detail changes, with bounded retries for retryable serialization failures and deterministic translation of a duplicate owned posting. Keep the actor in every application write predicate, including order rebalancing. Use a consistent transaction view when a result needs several relation reads.

Filter a historical card with a missing or foreign posting from relation bearing reads, counts and stage operations. A historical card with a valid posting and an invalid optional resume stays visible with a null resume and null projected resume id. Read paths and mutation results use the same projection so a relation cannot surface through a secondary endpoint or an error message.

After draining old tracker writers, use an idempotent data repair to clear only invalid optional resume links, preserving the cards, postings and resumes. Record aggregate counts before and after. This prevents a later resume deletion from nulling a foreign legacy relationship as a side effect. Keep cards with a foreign required posting hidden, with owner deletion of the card still available by its id. When the owner of a posting tries to delete it and an existing foreign relation triggers the database's restrict rule, return a generic posting in use result without exposing the relation. Reconcile such rows through scoped support cleanup before retrying the posting deletion.

## Build and verification

Start with a successful owner path and a generic denial from the tracker action through a disposable PostgreSQL database. Test a foreign posting, a foreign resume, an owned resume for a different owned posting and quick add with a supplied resume. Confirm a failing quick add leaves no extra posting. Then seed invalid historical relations directly in the test database. Assert no related fields or resume ids appear in board, detail or transition results, and no foreign related rows affect posting counts. Check that rejected detail and stage operations do not modify posting data. Verify the optional link repair is repeatable, a foreign legacy relation blocks posting deletion safely, owners can delete their legacy cards, and normal reordering still works through the Copilot action. Cover a concurrent duplicate or relation deletion and confirm both synthetic accounts' database state after each denial.

## Rationale

The application repository already serves the tracker and the Copilot write surface. A common guarded projection and owner scoped transaction fix the current paths and protect older rows without changing how posting and resume deletion work. A compound foreign key design would require a separate decision about cleanup and how to preserve nulling of optional resume links.
