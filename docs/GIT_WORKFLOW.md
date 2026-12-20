# Team Git workflow

Use your own name and GitHub account. Follow the [setup guide](../README.md#installation) once. Run commands in PowerShell at the repository root. Replace the example task, files and branch with yours.

## 1. Agree on the task

Choose a task from [Sprint 1](../specs/001-accounts-health/tasks.md), [Sprint 2](../specs/002-workout/tasks.md) or [Sprint 3](../specs/003-meals-daily-goals/tasks.md). Link an issue with the story ID, expected result, owner, reviewer and dependencies. Agree with affected teammates before changing shared rules, routes, schema or overlapping files.

### Working with Spec Kit

Open the [feature index](../specs/README.md#feature-index). Each feature uses the Lean preset. The checked-in [Spec Kit](https://github.com/github/spec-kit/tree/ef49c03881f773da55019f50bc41156a6334ec43) files support Codex. Running the app or reading Markdown needs no Spec Kit installation.

- **Existing feature.** Edit the owning `spec.md` first for a rule change. Update the technical approach in `plan.md`, dependency-ordered work in `tasks.md` and affected links in [Traceability](testing/TRACEABILITY.md). Keep sprint IDs, owners, reviewer and PR evidence with the checklist in `tasks.md`. Record human acceptance in the [workbook](overall/GROUP_13_PLAN.xlsx).
- **New feature.** In Codex chat, give `$speckit-specify` an unused directory such as `specs/004-example` and the expected outcome. Review before `$speckit-plan`, then `$speckit-tasks`. Run `$speckit-analyze` on the selected feature and review findings before implementing an approved change. Never regenerate completed work just to reorganize documents.
- **Check one feature.** In a fresh PowerShell terminal at the project root, select its directory for this session. The command checks file presence. Ask the agent to review the actual content separately, naming the same directory. The feature pointer is local and ignored by Git.

```powershell
$env:SPECIFY_FEATURE_DIRECTORY = 'specs/003-meals-daily-goals'
$env:SPECIFY_FEATURE_NO_PERSIST = '1'
.\.venv\Scripts\python.exe -B .specify/scripts/python/check_prerequisites.py --json --require-spec --require-tasks --include-tasks
```

## 2. Create a branch

Check `git status` first. Save unrelated work on its own branch. Start with a clean working tree. If the task depends on an unmerged PR, agree on the base branch before starting.

```powershell
git switch main
git pull --ff-only origin main
git switch -c feature/S1-07-tdee
```

Use `feature/`, `fix/` or `docs/` and the task ID. On a later visit, switch to the existing branch without `-c`.

## 3. Verify and publish

Run the [relevant checks](../README.md#development-and-testing). For UI changes, build and try both success and failure in the browser. For documentation, verify links and compare claims against the code. Review the diff and stage only your task files.

```powershell
git status
git diff
git add apps/api/health/calculations.py apps/api/tests/test_health.py
git diff --staged
git commit -m "feat(S1-07): add TDEE calculation"
git push -u origin feature/S1-07-tdee
```

A commit stays local until you push. A branch push updates the branch and any existing PR. Open a [pull request](https://github.com/DozenBro/group13-smart-nutrition-fitness/compare) into `main` and request the assigned review.

## 4. Record evidence and review

Use one entry in the PR for each contributor. Link the PR under the corresponding sprint ID in `tasks.md`.

```text
Member, date, task and story IDs:
Issue, branch and commit:
What changed and why:
AI assistance and what I checked personally:
Checks, actual outcomes and evidence:
Skipped checks, risks and next steps:
Reviewer and conclusion when available:
```

The reviewer checks the criteria, code, test evidence and failure cases. Push corrections to the same branch. Request another look at significant changes. Resolve feedback and conflicts, check CI and obtain another member’s approval before **Squash and merge**. Include the task ID. The author or agreed reviewer can merge. These are team rules. Check the [Definition of Done](#definition-of-done) before closing the story.

## Definition of Done

Move a story through Not started → In progress → In review → Done. If blocked, record the issue, owner and next check.

Mark a **story** Done when its acceptance criteria have been checked, relevant tests pass on the recorded build, the UI, API and database work together, and another member has reviewed the change. Update the specification, migrations and setup instructions when affected. Record each person’s work and AI assistance. A completed work package in Excel can still require independent verification.

## If main moves during review

On your clean task branch, update from the shared branch.

```powershell
git branch --show-current
git fetch origin
git merge --no-edit origin/main
```

For conflicts, use `git status`, compare the affected lines with the other owner, edit the agreed result, stage resolved files and finish with `git commit`. Repeat the checks and push. If uncertain, share the command, branch and sanitized error. Avoid force pushes, hard resets and deleting teammates’ branches.

## Shared AI prompt

Keep shared code and documentation in English. Use fictional records. Remove secrets and private data from prompts, screenshots and commits. Never push directly to `main`.

```text
Read AGENTS.md, specs/README.md and the relevant specs/<feature>/ files.
My name / role: [from docs/DEMO.md, Six review assignments]
Task / issue / acceptance criteria: [IDs, links, and expected outcomes]
Current branch / starting commit: [actual values]
Work only on this task branch. Preserve unrelated changes.
Explain each change and how I can verify it. Flag missing decisions.
Before committing, show the changed files and actual verification results.
Push only to the task branch when authorized. Do not merge or push to main.
At handover, summarize changes, AI assistance, checks, blockers, and next steps.
```
