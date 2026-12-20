# Smart Nutrition & Fitness · Project specification

Group 13 · [Course brief](<overall/Project Description.docx>) · [Workbook](overall/GROUP_13_PLAN.xlsx) · [Architecture](design/README.md) · [Verification](testing/TRACEABILITY.md) · [Demo](DEMO.md)

## Problem statement

Students in Vietnam need to combine measurement history, goal-based exercise and meals within a budget. Members manage their own records. Admins control access and maintain catalogs.

**Scope.** Local course demo with an account-specific calendar. The course brief includes Challenges (US-C01), which the team deferred. Catalog deletion archives records to preserve plans. Public hosting, maps, diagnosis, ordering, payments, wearables, social features and AI-generated recommendations are outside delivery.

## Business rules

[Business requirements](../specs/business-requirements/README.md) · [Use cases](../specs/use-cases/README.md) · [Entity model](../specs/entities/README.md) · [Cross-feature acceptance criteria](../specs/acceptance-criteria/README.md)

| Feature and requirements | Technical approach | Work and checks | Owners and review |
| --- | --- | --- | --- |
| [001 · Accounts, BMI and TDEE](../specs/001-accounts-health/spec.md) | [Plan](../specs/001-accounts-health/plan.md) | [Tasks](../specs/001-accounts-health/tasks.md) | [Sprint 1 · WBS 1.1–1.9](sprints/SPRINT_1.md) |
| [002 · Exercise catalog and workout plans](../specs/002-workout/spec.md) | [Plan](../specs/002-workout/plan.md) | [Tasks](../specs/002-workout/tasks.md) | [Sprint 2 · WBS 2.1–2.8](sprints/SPRINT_2.md) |
| [003 · Meals, daily goals and streaks](../specs/003-meals-daily-goals/spec.md) | [Plan](../specs/003-meals-daily-goals/plan.md) | [Tasks](../specs/003-meals-daily-goals/tasks.md) | [Sprint 3 · WBS 3.1–3.7](sprints/SPRINT_3.md) |

**Trace one rule.** How do two simultaneous clicks earn just one day? [BR-004](../specs/business-requirements/README.md#br-004) → [UC-008](../specs/use-cases/README.md#uc-008) → [US-S01 AC3](../specs/003-meals-daily-goals/spec.md#us-s01) → [day advancement](../apps/api/routine.py) → [two-tab test](../apps/api/tests/test_meals.py#L267) → [U08–U09](../specs/acceptance-criteria/README.md#daily-goals). Sprint 2 introduced the streak. Feature 003 owns the final rule shared with meals.

**Provenance.** On 20 December 2026 the team’s existing requirements and implementation at [0aaab92](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/0aaab920d0258c1b17e146c25fe5c3b89a757228) were organized with GitHub Spec Kit Lean. BR, UC, FR, SC and T numbers are retrospective labels. Original story, AC, sprint and decision IDs remain traceable. P1 covers essential flows, P2 covers supporting flows. These priorities guide review and do not change scope. Checked tasks indicate delivered work. Human acceptance belongs in the workbook.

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
| D-01 | Deliver accounts and health, then workouts, then meals and integration. | Tá Anh | Adopted 3 Dec · [Delivery scope](#business-rules) |
| D-02 | Use Mifflin–St Jeor and the agreed input ranges for the course build. | Tá Anh / Thắng | Adopted 3 Dec · [Calculation contract](testing/TRACEABILITY.md#calculation-examples) |
| D-03 | Normalize email. Hash new passwords with Passlib `bcrypt_sha256` and support existing bcrypt records. Store only the session token digest. Provision the demo Admin through the local command. Enforce session and role checks on the server. | Tuấn Anh / Đạt | Adopted 3 Dec · [Account contract](design/README.md#api-reference) |
| D-04 | Defer Challenges (US-C01) to the future backlog. | Tá Anh | Deferred 3 Dec · [S3-05](sprints/SPRINT_3.md#tasks-and-assignments) |
| D-05 | Use the account calendar for completion and real time for measurements, log timestamps and authentication. | Tá Anh / Bảo | Revised for local demo · [FR-304 and US-S01](../specs/003-meals-daily-goals/spec.md#us-s01) |
| D-06 | Demonstrate React, FastAPI and PostgreSQL locally. Public hosting and a domain are outside the submission. | Hưng | Confirmed 3 Dec · [Setup](../README.md#installation) |
| D-07 | Keep role codes A–F. Record task owner, reviewer and actual contribution in sprint issues and PRs. | All six members | Roster recorded 20 Nov · [Responsibilities](#roles-and-responsibilities) |

## Definition of Done

Mark a **story** Done when its acceptance criteria have been checked, relevant tests pass on the recorded build, the UI, API and database work together, and another member has reviewed the change. Update the specification, migrations and setup instructions when affected. Record each person’s work and AI assistance. A completed work package in Excel can still require independent verification.

**Workflow** — Take a task from its sprint, agree on the owner and reviewer, follow the [Git and AI workflow](GIT_WORKFLOW.md), then link the PR and evidence to the task. Use Not started → In progress → In review → Done. For a blocked task record the issue, owner and next check.

[Project constitution](../.specify/memory/constitution.md) · [Data sources](data_sources_and_collection_guide.md) · [Known limitations](testing/TRACEABILITY.md#known-limitations) · [Report](overall/PROJECT_REPORT.docx) · [Earlier decisions and history](https://github.com/DozenBro/group13-smart-nutrition-fitness/blob/0197b98e0badc60364159491adc53815380c391c/docs/PROJECT_SPEC.md#revision-history-and-sources)
