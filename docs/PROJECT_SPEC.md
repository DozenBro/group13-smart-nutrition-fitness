# Smart Nutrition & Fitness · Project specification

**Group 13 · Software Engineering · Version 0.17**

[Course brief](<overall/Project Description.docx>) · [Plan and acceptance](overall/GROUP_13_PLAN.xlsx) · [System design](design/README.md) · [Verification](testing/TRACEABILITY.md) · [Demo](DEMO.md)

## Problem statement

A student in Vietnam wants to track weight, follow a workout schedule and pick affordable meals. Keeping those records in separate places makes it hard to see what remains for the day. **Today** combines the latest measurements, meal intake, next workout and daily goals for one account.

| Actor | Goal |
| --- | --- |
| Member | Record measurements, understand BMI and estimated daily energy expenditure (TDEE), follow a workout plan and choose meals within a daily budget. Track consecutive completed days. |
| Admin | Manage account status and maintain the exercise and food catalogs. |

## Scope and delivery plan

| Delivery order | Required demonstration | WBS |
| --- | --- | --- |
| [Sprint 1 · Accounts and health](sprints/SPRINT_1.md) | A Member signs in, saves a measurement and reads their indicators and history. An Admin locks and unlocks an account. | 1.1–1.9 |
| [Sprint 2 · Workout](sprints/SPRINT_2.md) | An Admin maintains the exercise catalog. A Member generates a schedule, completes one session and sees the remaining daily goals. Streak credit requires all daily goals. | 2.1–2.8 |
| [Sprint 3 · Meals and integration](sprints/SPRINT_3.md) | A Member requests a qualifying meal plan, sees the outcome when no combination fits and completes training and rest days. | 3.1–3.7 |
| Final acceptance | Repeat the integrated journeys on the local demo build. Record the commit, observations, defects and handover. | 4.1–4.2 |

The course submission runs locally (D-06). Maps, ordering, wearables, payments, social networking, medical diagnosis and AI-generated plans are outside this release. Tá Anh records any scope change under D-01.

**Differences from the original brief.** The brief includes Challenges. The team deferred them under D-04. Catalog deletion archives records to preserve saved plans. The delivered client uses React and CSS with a FastAPI server. One account can advance several simulated days during a local demonstration.

## Business rules

| Area | Required behavior | Rule and detailed criteria |
| --- | --- | --- |
| Accounts and ownership | A Member can read or change only their own private records. The server identifies the account and its role from the session. Only an Admin can manage accounts or change either catalog. | D-03 · [S1-R04/R05](sprints/SPRINT_1.md#sprint-1-rules) · [US-AD02](sprints/SPRINT_2.md#us-ad02-manage-the-exercise-catalog) · [US-AD03](sprints/SPRINT_3.md#us-ad03-manage-vietnamese-foods) |
| Session lifetime | A Bearer session expires after seven days. Logout revokes that session. Locking an account revokes its existing sessions and prevents login while the account is locked. | D-03 · [US-A02](sprints/SPRINT_1.md#us-a02-log-in-and-log-out) · [US-AD01](sprints/SPRINT_1.md#us-ad01-manage-account-status) |
| Measurements and BMI | Accept weight greater than 0 and at most 500 kg, height from 50 to 250 cm inclusive, and up to two decimal places for both. Keep saved measurements in history. BMI equals weight in kg divided by height in metres squared, rounded half up to two decimals. | D-02 · [S1-R01/R02](sprints/SPRINT_1.md#sprint-1-rules) |
| Energy estimate | For ages 19–78 inclusive, use the latest measurement, current profile, Mifflin–St Jeor equation and activity factor. Members update age manually. If TDEE is unavailable, saved BMI and history remain visible. | D-02 · [US-H04](sprints/SPRINT_1.md#us-h04-view-tdee) · [Formula and worked examples](testing/TRACEABILITY.md#calculation-examples) |
| Workout plan | Select active, approved exercises for the chosen goal. Weight loss and muscle gain each produce four sessions per plan. Maintenance produces three. Complete sessions in order, at most once per training day. The schedule alternates training and rest, even across goal changes. If too few exercises match, explain the shortage. Generating a new plan archives the previous plan and preserves its sessions and logs. | [S2-D01/D02](sprints/SPRINT_2.md#rules-and-decisions) · [US-W01](sprints/SPRINT_2.md#us-w01-obtain-and-view-a-goal-based-plan) |
| Completion and streak | Earn one streak day after completing breakfast, lunch and dinner on the current plan plus one workout on training days. Rest days require the three meals alone. Advance the account’s demo date immediately and clear the active meal counter. Repeated requests cannot grant another day. Logs remain append-only. | D-05 · [S2-D03](sprints/SPRINT_2.md#rules-and-decisions) · [US-M02](sprints/SPRINT_3.md#us-m02-record-meals-and-update-activity) |
| Meal selection | Generate breakfast, lunch and dinner using three distinct foods and one catalog portion per slot. Support no dietary preference or vegetarian. Total energy must be 90–110% of current TDEE inclusive, and total price must be at or below the daily VND budget. Exclude the previous demo day’s latest menu. Replace a menu only with zero or three meals recorded. Count only the active menu’s logged calories. Explain when no combination qualifies. | [S3-D01/D02](sprints/SPRINT_3.md#rules-and-decisions) · [US-M01](sprints/SPRINT_3.md#us-m01-obtain-and-view-meal-suggestions) |
| Catalog history | Archiving or editing an exercise preserves the saved workout prescription and logs. Saved meal plans retain the original portions and prices when foods change. The team’s delivery targets are at least 40 individually reviewed exercises and 60 individually reviewed foods. | [S2-D02/D04](sprints/SPRINT_2.md#rules-and-decisions) · [S3-D02/D03](sprints/SPRINT_3.md#rules-and-decisions) |

## Roles and responsibilities

These are assigned responsibilities. The [review assignments](DEMO.md#six-review-assignments) identify what to inspect. The plan and PR record each member’s actual work.

| Role | Member | Responsibility |
| --- | --- | --- |
| A | Tá Anh | Scope, acceptance criteria, BMI and TDEE, report |
| B | Tuấn Anh | Backend, migrations, authentication and ownership |
| C | Bảo | Interface, charts and integration |
| D | Đạt | Exercise catalog, workout planning and completion |
| E | Thắng | Food sources, portions and meal planning |
| F | Hưng | Setup, CI, browser checks and release verification |

## Decision register

The lead confirmed the core scope on 3 December 2026. D-05 records the later demo calendar revision. Keep the rule, story and tests aligned when revising a decision.

| ID | Decision | Owner | Record |
| --- | --- | --- | --- |
| D-01 | Deliver accounts and health, then workouts, then meals and integration. | Tá Anh | Adopted 3 Dec · [Delivery scope](#scope-and-delivery-plan) |
| D-02 | Use Mifflin–St Jeor and the agreed input ranges for the course build. | Tá Anh / Thắng | Adopted 3 Dec · [Calculation contract](testing/TRACEABILITY.md#calculation-examples) |
| D-03 | Normalize email. Hash new passwords with Passlib `bcrypt_sha256` and support existing bcrypt records. Store only the session token digest. Provision the demo Admin through the local command. Enforce session and role checks on the server. | Tuấn Anh / Đạt | Adopted 3 Dec · [Account contract](design/README.md#api-reference) |
| D-04 | Defer Challenges (US-C01) to the future backlog. | Tá Anh | Deferred 3 Dec · [Sprint 3 scope](sprints/SPRINT_3.md#us-c01-basic-challenges) |
| D-05 | Use the later of the Vietnam server date and the day after this account’s last completed demo day. Keep real timestamps for measurements, sessions and log creation. Completion entries are final and cannot be backdated. | Tá Anh / Bảo | Revised for local demo · [Completion and streak rules](sprints/SPRINT_2.md#rules-and-decisions) |
| D-06 | Demonstrate React, FastAPI and PostgreSQL locally. Public hosting and a domain are outside the submission. | Hưng | Confirmed 3 Dec · [Setup](../README.md#installation) |
| D-07 | Keep role codes A–F. Record task owner, reviewer and actual contribution in sprint issues and PRs. | All six members | Roster recorded 20 Nov · [Responsibilities](#roles-and-responsibilities) |

**Technical rationale.** The [system design](design/README.md#architecture) explains why the team uses one modular API and one PostgreSQL database. The [completion sequence](design/README.md#completion) shows how one transaction protects daily progress.

## Definition of Done

Mark a **story** Done when its acceptance criteria have been checked, relevant tests pass on the recorded build, the UI, API and database work together, and another member has reviewed the change. Update the specification, migrations and setup instructions when affected. Record each person’s work and AI assistance. A completed work package in Excel can still require independent verification.

**Workflow** — Take a task from its sprint, agree on the owner and reviewer, follow the [Git and AI workflow](GIT_WORKFLOW.md), then link the PR and evidence to the task. Use Not started → In progress → In review → Done. For a blocked task record the issue, owner and next check.

## Release evidence

- [Story matrix and observed results](testing/TRACEABILITY.md) link 15 in-scope stories to tests. The [known limitations](testing/TRACEABILITY.md#known-limitations) identify checks for the submitted build.
- [Data sources and review targets](data_sources_and_collection_guide.md) distinguish imported records from complete dishes and reviewed samples.
- [Report](overall/PROJECT_REPORT.docx) and [presentation](DEMO.md) describe the candidate. Record the exact accepted commit in the workbook after independent review.

<details>
<summary>Specification history</summary>

The November drafts established three sprint files and the six roles. Version 0.14 recorded local scope and the core rules. Versions 0.15–0.16 consolidated the business rules and introduced the account calendar and verification matrix. Version 0.17 organizes the same release around the implemented design and separates candidate checks from human sign-off. [Earlier revision log](https://github.com/DozenBro/group13-smart-nutrition-fitness/blob/0197b98e0badc60364159491adc53815380c391c/docs/PROJECT_SPEC.md#revision-history-and-sources)

</details>
