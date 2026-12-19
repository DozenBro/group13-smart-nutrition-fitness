# Group 13 Project Specification

**Smart Nutrition and Fitness System · Version 0.16 · 19 December 2026**

[Submission plan](GROUP_13_PLAN.xlsx) · [Report](PROJECT_REPORT.docx) · [Traceability](testing/TRACEABILITY.md) · [Demo and diagrams](DEMO.md)

## Problem statement

A Member in Vietnam may record measurements in one place, follow workouts in another and still need a meal plan that fits local food prices and preferences. The project connects those activities in one application for a local course demonstration. [Original course brief](<Project Description.docx>)

## Product Goal

| Actor | What they should be able to do |
| --- | --- |
| Member | Record measurements, understand BMI and estimated daily energy expenditure (TDEE), follow a workout plan and choose meals within a daily budget. Track activity across days. |
| Admin | Manage account status and maintain the exercise and food catalogs used to generate plans. |

## Document Map

| Reader question | Where to look |
| --- | --- |
| What must the product do in a specific situation? | [Business rules](#business-rules) |
| What is in scope, who owns it and who agreed to it? | [Delivery plan](#scope-and-delivery-plan) · [Team roles](#roles-and-responsibilities) · [Decision register](#decision-register) |
| How do we know a story is complete? | [Definition of Done](#definition-of-done) and the acceptance criteria in the owning sprint |
| How do I run the app or check a reported result? | [Setup](../README.md#installation) · [Sprint 1 test record](testing/SPRINT_1_TEST_PLAN.md) · [Progress and defects](#current-progress-and-open-defects) |

## Scope and Delivery Plan

<a id="feature-priorities-for-team-confirmation"></a>
<a id="release-priorities"></a>

| Delivery order | Required demonstration | WBS |
| --- | --- | --- |
| [Sprint 1 · Accounts and health](sprints/SPRINT_1.md) | A Member signs in, saves a measurement and reads their indicators and history. An Admin locks and unlocks an account. | 1.1–1.9 |
| [Sprint 2 · Workout](sprints/SPRINT_2.md) | An Admin maintains the exercise catalog. A Member generates a schedule, completes one session and sees the remaining daily goals. Streak credit requires all daily goals. | 2.1–2.8 |
| [Sprint 3 · Meals and integration](sprints/SPRINT_3.md) | A Member requests a qualifying meal plan, sees the outcome when no combination fits and logs a meal toward the shared activity streak. | 3.1–3.7 |
| Final acceptance | Repeat the integrated journeys on the local demo build. Record the commit, observations, defects and handover. | 4.1–4.2 |

The course submission runs locally (D-06). Challenges are deferred (D-04). Maps, ordering, wearables, payments, social networking, medical diagnosis and AI-generated plans are outside this release. Tá Anh records any scope change under D-01.

## Business Rules

These are the agreed outcomes for the release. The linked sprint criteria define how to verify them. Implementation and test results are recorded separately under [Current Progress and Open Defects](#current-progress-and-open-defects).

| Area | Required behavior | Rule and detailed criteria |
| --- | --- | --- |
| Accounts and ownership | A Member can read or change only their own private records. The server identifies the account and its role from the session. Only an Admin can manage accounts or change either catalog. | D-03 · [S1-R04/R05](sprints/SPRINT_1.md#sprint-1-rules) · [US-AD02](sprints/SPRINT_2.md#us-ad02-manage-the-exercise-catalog) · [US-AD03](sprints/SPRINT_3.md#us-ad03-manage-vietnamese-foods) |
| Session lifetime | A Bearer session expires after seven days. Logout revokes that session. Locking an account revokes its existing sessions and prevents login while the account is locked. | D-03 · [US-A02](sprints/SPRINT_1.md#us-a02-log-in-and-log-out) · [US-AD01](sprints/SPRINT_1.md#us-ad01-manage-account-status) |
| Measurements and BMI | Accept weight greater than 0 and at most 500 kg, height from 50 to 250 cm inclusive, and up to two decimal places for both. Keep saved measurements in history. BMI equals weight in kg divided by height in metres squared, rounded half up to two decimals. | D-02/D-05 · [S1-R01/R02](sprints/SPRINT_1.md#sprint-1-rules) |
| Energy estimate | For ages 19–78 inclusive, use the latest measurement, current profile, Mifflin–St Jeor equation and activity factor. Members update age manually. If TDEE is unavailable, saved BMI and history remain visible. | D-02 · [US-H04](sprints/SPRINT_1.md#us-h04-view-tdee) · [Formula and worked examples](testing/SPRINT_1_TEST_PLAN.md#calculation-examples) |
| Workout plan | Select active, approved exercises for the chosen goal. Weight loss and muscle gain each produce four sessions per plan. Maintenance produces three. Complete sessions in order, at most once per training day. The schedule alternates training and rest, even across goal changes. If too few exercises match, explain the shortage. Generating a new plan archives the previous plan and preserves its sessions and logs. | [S2-D01/D02](sprints/SPRINT_2.md#rules-and-decisions) · [US-W01](sprints/SPRINT_2.md#us-w01-obtain-and-view-a-goal-based-plan) |
| Completion and streak | Earn one streak day after completing breakfast, lunch and dinner on the current plan plus one workout on training days. Rest days require the three meals alone. Advance the account’s demo date immediately and clear the active meal counter. Repeated requests cannot grant another day. Logs remain append-only. | D-05 · [S2-D03](sprints/SPRINT_2.md#rules-and-decisions) · [US-M02](sprints/SPRINT_3.md#us-m02-record-meals-and-update-activity) |
| Meal selection | Generate breakfast, lunch and dinner using three distinct foods and one catalog portion per slot. Support no dietary preference or vegetarian. Total energy must be 90–110% of current TDEE inclusive, and total price must be at or below the daily VND budget. Exclude the previous demo day’s latest menu. Replace a menu only with zero or three meals recorded. Count only the active menu’s logged calories. Explain when no combination qualifies. | [S3-D01/D02](sprints/SPRINT_3.md#rules-and-decisions) · [US-M01](sprints/SPRINT_3.md#us-m01-obtain-and-view-meal-suggestions) |
| Catalog history | Archiving or editing an exercise preserves the saved workout prescription and logs. Saved meal plans retain the original portions and prices when foods change. The team’s delivery targets are at least 40 individually reviewed exercises and 60 individually reviewed foods. | [S2-D02/D04](sprints/SPRINT_2.md#rules-and-decisions) · [S3-D02/D03](sprints/SPRINT_3.md#rules-and-decisions) |

## Roles and Responsibilities

A–F are the stable role codes used across the project plan. Each task has a named owner and reviewer in its sprint. The submitting member explains the result, records any AI assistance and identifies what they personally verified.

| Role | Name      | Responsibility                             | Sprint 1 support                                                     |
| ---- | --------- | ------------------------------------------ | -------------------------------------------------------------------- |
| A    | Tá Anh   | Requirements, profiles, BMI/TDEE           | Finalize acceptance criteria, formulas, and hand-calculated examples |
| B    | Tuấn Anh | Backend, database, authentication          | Design users/profiles/sessions, migrations, and ownership checks     |
| C    | Bảo      | Interface and integration                  | Figma, forms, login screens, dashboard, and charts                   |
| D    | Đạt     | Sprint 2 workout module                    | Review edge cases, API tests, and access to other accounts' records  |
| E    | Thắng    | Sprint 3 meal module                       | Review profile inputs, try user journeys, and prepare sourced data   |
| F    | Hưng     | Setup, CI, deployment, and browser testing | Run on a second machine, retain CI links, and coordinate the demo    |

## Architecture and Tools

```mermaid
flowchart LR
    U[Member or Admin] --> UI[React and Vite]
    UI -->|REST JSON| API[FastAPI and authorization]
    API --> H[Accounts, health and Admin routes]
    API --> W[Workout, food and meal routes]
    W --> S[Daily goals and streak]
    S --> DB
    H --> DB[(PostgreSQL through SQLAlchemy)]
    W --> DB
```

| Layer | Tools and responsibility |
| --- | --- |
| Browser | React and Vite render forms, charts and plans. The client sends REST/JSON requests and displays validation, empty and error states. |
| API | FastAPI and Pydantic validate requests. Backend modules enforce permissions, compute indicators and apply selection and completion rules. Swagger UI exposes the contracts. |
| Storage | PostgreSQL stores accounts, measurements, catalogs, plans and logs. SQLAlchemy handles persistence. Alembic versions the schema. |
| Verification and design | pytest and FastAPI TestClient exercise the backend. GitHub Actions builds and tests changes. Browser checks verify integrated flows. Figma and diagrams.net support screen and data design. |

### Source organization

The [repository layout](../README.md#repository-layout) follows the two runnable applications. The API is a modular monolith. Accounts, health, nutrition and workouts share a database and a single process. The React app groups screens by feature, so a member can trace a change from a screen to its API and tests. The root launcher coordinates local setup.

### Why this architecture

The team can run one Python API and one PostgreSQL instance on the demo computer. Keeping calculations and ownership checks on the server gives every screen the same rules. Migrations reproduce the schema on another machine, while seed files supply catalog records. The [Sprint 1 ERD](design/SPRINT_1_ERD.md) and [API contract](design/SPRINT_1_API.md) trace a Member’s profile and measurements across these layers.

<a id="open-decisions"></a>
## Decision register

The lead confirmed the core release decisions on 3 December 2026. Use the IDs below when a rule changes, and update the owning sprint and its acceptance checks together.

| ID | Decision | Owner | Record |
| --- | --- | --- | --- |
| D-01 | Deliver accounts and health, then workouts, then meals and integration. | Tá Anh | Adopted 3 Dec · [Delivery scope](#scope-and-delivery-plan) |
| D-02 | Use Mifflin–St Jeor and the agreed input ranges for the course build. | Tá Anh / Thắng | Adopted 3 Dec · [Calculation contract](testing/SPRINT_1_TEST_PLAN.md#calculation-examples) |
| D-03 | Normalize email. Hash new passwords with Passlib `bcrypt_sha256` and support existing bcrypt records. Store only the session token digest. Provision the demo Admin through the local command. Enforce session and role checks on the server. | Tuấn Anh / Đạt | Adopted 3 Dec · [Account contract](design/SPRINT_1_API.md) |
| D-04 | Defer Challenges (US-C01) to the future backlog. | Tá Anh | Deferred 3 Dec · [Sprint 3 scope](sprints/SPRINT_3.md#us-c01-basic-challenges) |
| D-05 | Use the later of the Vietnam server date and the day after this account’s last completed demo day. Keep real timestamps for measurements, sessions and audit logs. | Tá Anh / Bảo | Revised for local demo · [Completion and streak rules](sprints/SPRINT_2.md#rules-and-decisions) |
| D-06 | Demonstrate React, FastAPI and PostgreSQL locally. Public hosting and a domain are outside the submission. | Hưng | Confirmed 3 Dec · [Setup](../README.md#installation) |
| D-07 | Keep role codes A–F. Record task owner, reviewer and actual contribution in sprint issues and PRs. | All six members | Roster recorded 20 Nov · [Responsibilities](#roles-and-responsibilities) |

### What each member can take next

| Member | Verification to hand back |
| --- | --- |
| Tá Anh | Link the agreed scope and the calculation review with Thắng to the relevant stories. |
| Tuấn Anh | Review server-side session, ownership and Admin checks with Đạt. Record the commit, findings and follow-up issues. |
| Bảo | Show what the Dashboard displays after saving a measurement when TDEE is unavailable. Record the expected and observed result. |
| Đạt | With Hưng, verify completion, retries, owner isolation, midnight and a missed day against the Sprint 2 rules. |
| Thắng | Independently check the worked TDEE examples. For meals, provide fixtures at the calorie and budget boundaries, including a no-match case. |
| Hưng | Coordinate the local walkthrough, record the exact build and check regressions on the demo machine. |

## Definition of Done

Apply these checks to each story. Its sprint file records the current result beside each AC. The boxes below are the reusable review template.

Acceptance criteria (AC) define verifiable outcomes for each story. Implementation and technical tasks link to their verification results.

- [ ]  All acceptance criteria for the story or task have been checked.
- [ ]  Relevant tests pass, with the commit, command, result, or CI run recorded.
- [ ]  Another person has reviewed the work and recorded their name and conclusion in the PR or log.
- [ ]  The interface, API, and database work together for the relevant flow.
- [ ]  The specification, API/migrations, and instructions reflect applicable changes.
- [ ]  Member contributions and AI assistance accurately describe the work performed.

Use **Not started → In progress → In review → Done**. When using **Blocked**, record the question/error, person needed, and next diagnostic step. Assess progress using acceptance criteria and evidence. Planning tasks can finish while a software story remains in progress.

## Member and AI Workflow

Follow the [Git workflow guide](GIT_WORKFLOW.md) for commands, pull requests, review, merging, and conflict handling.

1. Take a task with an owner, reviewer, and expected outcome. Create or link its issue.
2. Read the main specification, sprint specification, acceptance criteria, and relevant decisions. Gather the necessary code and files.
3. Work on a task branch. Record assumptions and questions as they arise.
4. Verify each step. Update the relevant sprint log with actual results.
5. Open a PR linking the task/story, changes, tests, and points requiring review.
6. Obtain another member's review. Update status and evidence when the acceptance criteria and Definition of Done are met.

Use the team Git workflow for task branches and review. Members take responsibility for results obtained with AI and can explain their verification. Use fictional data in prompts and logs, removing credentials before sharing.

### Shared AI Prompt

```text
You are supporting Group 13's Smart Nutrition and Fitness project.
Read docs/PROJECT_SPEC.md and docs/sprints/SPRINT_[1|2|3].md.
Member: [name, role A–F]
Task / story / issue: [ID and link]
Starting commit: [commit]
Goal for this session: [one outcome]
Relevant acceptance criteria and decisions: [IDs and details]
Code, attempted commands, and errors: [relevant context]

Explain briefly and propose one small step with a way to verify it.
State assumptions and missing decisions that affect the current step.
At handover, record changed files, AI assistance, what the member verified,
commands executed, actual results, and the next step.
Use the sprint log template. Mark completion against evidenced criteria.
```

When switching AI tools or handing work to another person, provide the commit, task, completed work, test results, and blockers. The specifications provide shared context. Members and AI update logs for each session and compare them with commits/PRs to verify progress.

<a id="immediate-team-actions"></a>
## Current Progress and Open Defects

| Baseline | Evidence and outstanding work |
| --- | --- |
| Demonstrated at `5afbbf9` | The recorded Windows demo covered the Sprint 1 Member/Admin flows and the workout flow after catalog import. The lead also reported successful setup and Sprint 1 flows on Thắng’s machine. [Test record](testing/SPRINT_1_TEST_PLAN.md#verification-record) · [CI run](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/46154159494) |
| Shared `main` at `d9a29fa` | PRs #18 and #19 added Admin exercise management, session-based Workout permissions and goal filtering before the result limit. [GitHub Actions](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/48468176292) |
| Local Sprint 1 and 2 fixes | 156 backend tests passed. The frontend built and Edge checked isolated tabs, account locking, TDEE recovery and all three workout goals. The database upgrade retained the sample records. [Verification details](PROJECT_STATUS.md#repository-and-verification) |

Track remaining issues in the [defect register](PROJECT_STATUS.md#open-defects). Independent review of the calculations and exercise data remains with the assigned reviewers. Sprint 3 implements Admin-only catalog writes, meal plans, completion and a shared activity streak. The team still needs to verify sources, review the release candidate and record final acceptance.

The [Sprint 3 walkthrough](sprints/SPRINT_3.md#demo-walkthrough) records the local checks for `d47e860`. The 173 backend tests and frontend build passed. The planner uses catalog entries flagged as whole meals. Only the newest plan for today accepts new completions.

See [the candidate checks](PROJECT_STATUS.md#release-candidate) for the newer application snapshot. The earlier commit counts above are historical.

## Revision History and Sources


| Version | Date             | Change                                                                                                                | Confirmation                                                                |
| ------- | ---------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 0.1     | 19 November 2026 | Initial combined Sprint 1 and shared workflow specification                                                           | Draft prepared with AI                                                      |
| 0.2     | 19 November 2026 | Split the main and three sprint specifications, retaining Sprint 1 IDs and evidence                                   | Draft awaiting team confirmation                                            |
| 0.3     | 19 November 2026 | Translate repository documentation into English and update navigation links                                           | Translation awaiting team review                                            |
| 0.4     | 20 November 2026 | Synchronize the roster across sprint assignments and planning artifacts                                               | Names supplied by the user; task acknowledgements and reviews pending       |
| 0.5     | 21 November 2026 | Link the sourced S1-07 TDEE proposal and integration handover                                                         | D-02 awaits team review; API/UI integration pending                         |
| 0.6     | 21 November 2026 | Link actionable Sprint 1 member/task checklists and database handoff requirements                                     | Documentation clarified; task completion still requires verification/review |
| 0.7     | 21 November 2026 | Record S1-04 auth/profile API implementation; update D-03 to "implemented, awaiting confirmation"                     | Tuấn Anh's session; formal D-03 confirmation pending                       |
| 0.8     | 22 November 2026 | Reconcile all three sprint baselines with merged code and add a reproducible defect/evidence checkpoint               | Documentation audit; team decisions and acceptance remain pending           |
| 0.9     | 22 November 2026 | Reconcile PR #14 dashboard/chart/Admin UI; retain session/backend defects and add dashboard failure-isolation finding | UI implementation exists; browser review and sprint acceptance pending      |
| 0.10    | 22 November 2026 | Add reader navigation, align the architecture diagram with the current modules, and link the browser test record      | Local walkthrough recorded. Team acceptance pending                         |
| 0.11    | 23 November 2026 | Refresh the main commit and CI reference, and verify the documented API operations and examples                       | Contract check recorded. US-A01 AC3 remains open                            |
| 0.12    | 26 November 2026 | Reconcile sprint criteria and separate branch UI work from merged delivery.                                           | Team acceptance pending                                                     |
| 0.13 | 3 December 2026 | Add the original brief, feature priorities, architecture rationale and named decision/test handoffs. | Proposed priorities, independent checks and team decisions remain open. |
| 0.14 | 3 December 2026 | Set local release scope, defer Challenges, and record the health, account, workout and meal rules. | Project lead confirmed core rules and second-machine smoke-test scope. |
| 0.15 | 10 December 2026 | Consolidate business rules, simplify navigation and distinguish release requirements from commit-specific evidence. | Editorial update using the existing decision and sprint IDs. |
| 0.16 | 19 December 2026 | Document D-05, feature folders, diagrams, the story-to-test matrix and the acceptance process. | Candidate for team review in PR #20. |

References include the [original course brief](<Project Description.docx>), the [Group 13 Agile workbook](GROUP_13_PLAN.xlsx), the project execution guide and the tool checklist.
