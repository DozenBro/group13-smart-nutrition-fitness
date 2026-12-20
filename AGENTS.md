# Group 13 working rules

These rules apply to everyone working on Smart Nutrition & Fitness, including AI assistants.

## Where to start

Read the [constitution](.specify/memory/constitution.md) and [feature index](specs/README.md#feature-index). For an existing feature, open its `spec.md`, `plan.md` and `tasks.md` before making changes. Keep each acceptance criterion in its owning feature. Keep sprint assignments, PRs and technical checkboxes together in that feature’s `tasks.md`. Link test evidence from the matrix. Preserve stable IDs. US-S01 belongs to feature 003 even though it began in Sprint 2.

## You can do this on your task branch

- Read the issue and the linked story criteria. Check `git status` before editing. Keep changes focused on the task and preserve teammates' unfinished work.
- Implement the feature, fix bugs, add tests, and update the affected documentation. Write shared code and documentation in English.
- Use AI to explain, draft, or review work. The member submitting it must be able to explain the change, say where AI helped, and show what they personally checked.
- Follow the [repository layout](README.md#repository-layout). Keep feature code and tests under the app they belong to. Run commands from the repository root.

## Coordinate first

- Tell affected teammates before changing a shared API, database schema, or business rule. For example, renaming a field in the food API also affects the React screen that reads it.
- If a decision is open, take it to the owner named in the spec. Record the agreed rule and its effect on tests. A working implementation alone does not settle a team decision.
- Get the owner's agreement before deleting their branch, overwriting their work, or resetting a database that contains their data. Preserve applied migration history by adding a new Alembic migration for schema changes.

## Do not

- Push directly to `main` or approve your own pull request (PR). An AI assistant may push a task branch when the member authorizes it. Leave the merge to the team.
- Put real passwords, tokens, personal health records, or local database files in Git, issues, or AI prompts. Use fictional records for demos and tests.
- Run tests that clear tables against `fitness_demo`. From the repo root on Windows, run `.\.venv\Scripts\python.exe manage.py test` to use `fitness_test`.
- Report a test you did not run as passed, invent reviewer approval, or mark a story **Done** while its acceptance criteria are still open.

## Before merging

Open a PR with the task ID, what changed, and the checks you ran. For a UI change, build the frontend and try the affected flow in the browser, including a failure case. For documentation, check the wording and links. Merge after another member approves, required checks pass, and review comments and conflicts are resolved.

See the [team workflow and Definition of Done](docs/GIT_WORKFLOW.md#definition-of-done).
