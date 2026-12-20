# Smart Nutrition & Fitness · Project constitution

Group 13 · v1.0 · 20 December 2026 · Existing course rules collected during Spec Kit adoption.

## I. Requirements and change control

A behavior change MUST identify the affected story, decision, expected outcome and test. Confirm shared rule, schema and API changes with the owners first. Distinguish intended behavior from a defect or a proposal. Preserve the original story and sprint IDs when reorganizing evidence.

## II. Account boundaries and data integrity

The server MUST verify session, role and ownership for private actions. Catalog changes must preserve historical plans. Log writes must be atomic and safe to retry. Preserve applied migration history and existing records. Use a new Alembic revision for schema changes.

## III. Reproducible local verification

Use fictional records. Never commit credentials, tokens, local database files or personal health data. Database tests MUST target `fitness_test` via the [project test command](../../README.md#development-and-testing). Use the demo database only for normal application use. Verify both successful and failing paths for a UI change.

## IV. Human review and evidence

Use task branches and reviewed pull requests. No direct push to main or self-approval. Keep shared code and documents in English. Identify AI assistance, the author's own checks and the exact build tested. Never invent a result, attribution or date. Apply the [Definition of Done](../../docs/GIT_WORKFLOW.md#definition-of-done) before closing a story.

## Governance

Propose amendments through the [team workflow](../../docs/GIT_WORKFLOW.md). Explain the reason and impact, obtain peer review and update affected specifications, plans and checks together. Feature rules belong in their owning specifications.
