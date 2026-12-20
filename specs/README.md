# Smart Nutrition & Fitness · Project specification

Group 13 · [Course brief](<../docs/overall/Project Description.docx>) · [Workbook](../docs/overall/GROUP_13_PLAN.xlsx) · [Architecture](../docs/design/README.md) · [Verification](../docs/testing/TRACEABILITY.md) · [Team](../docs/DEMO.md#six-review-assignments) · [Demo](../docs/DEMO.md)

## Problem statement

Students in Vietnam need to combine measurement history, goal-based exercise and meals within a budget. Members manage their own records. Admins control access and maintain catalogs.

**Scope.** The local demo uses a separate calendar for each account. See D-04 for the change to Challenges in the original brief. Maps, diagnosis, orders, payments, wearables, social features and AI-generated recommendations are outside delivery.

## Feature index

[Business requirements](business-requirements/README.md) · [Use cases](use-cases/README.md) · [Entity model](entities/README.md) · [Cross-feature acceptance criteria](acceptance-criteria/README.md)

| Feature and requirements | Technical approach | Tasks, owners and evidence |
| --- | --- | --- |
| [001 · Accounts, BMI and TDEE](001-accounts-health/spec.md) | [Plan](001-accounts-health/plan.md) | [Sprint 1 · WBS 1.1–1.9](001-accounts-health/tasks.md) |
| [002 · Exercise catalog and workout plans](002-workout/spec.md) | [Plan](002-workout/plan.md) | [Sprint 2 · WBS 2.1–2.8](002-workout/tasks.md) |
| [003 · Meals, daily goals and streaks](003-meals-daily-goals/spec.md) | [Plan](003-meals-daily-goals/plan.md) | [Sprint 3 · WBS 3.1–3.7](003-meals-daily-goals/tasks.md) |

**Trace one rule.** How do two simultaneous clicks earn just one day? [BR-004](business-requirements/README.md#br-004) → [UC-008](use-cases/README.md#uc-008) → [US-S01 AC3](003-meals-daily-goals/spec.md#us-s01) → [day advancement](../apps/api/routine.py) → [two-tab test](../apps/api/tests/test_meals.py#L286) → [U08–U09](acceptance-criteria/README.md#daily-goals). Sprint 2 introduced the streak. Feature 003 owns the final rule shared with meals.

**How to read a feature.** `spec.md` defines the behavior. `plan.md` explains the design. `tasks.md` pairs each sprint assignment with technical work and evidence. P1 marks core flows and P2 supporting flows.

## Decision register

The lead confirmed the core scope on 3 December 2026. D-05 records the later demo calendar revision. Keep the rule, story and tests aligned when revising a decision.

| ID | Decision | Owner | Record |
| --- | --- | --- | --- |
| D-01 | Deliver accounts and health, then workouts, then meals and integration. | Tá Anh | Adopted 3 Dec · [Delivery scope](#feature-index) |
| D-02 | Use Mifflin–St Jeor and the agreed input ranges for the course build. | Tá Anh / Thắng | Adopted 3 Dec · [Calculation rules](001-accounts-health/spec.md#calculation-rules) |
| D-03 | Normalize email. Hash new passwords with Passlib `bcrypt_sha256` and support existing bcrypt records. Store only the session token digest. Provision the demo Admin through the local command. Enforce session and role checks on the server. | Tuấn Anh / Đạt | Adopted 3 Dec · [Account contract](../docs/design/README.md#api-reference) |
| D-04 | Defer Challenges (US-C01) to the future backlog. | Tá Anh | Deferred 3 Dec · [S3-05](003-meals-daily-goals/tasks.md#s3-05-challenges) |
| D-05 | Use the account calendar for completion and real time for measurements, log timestamps and authentication. | Tá Anh / Bảo | Revised for local demo · [FR-304 and US-S01](003-meals-daily-goals/spec.md#us-s01) |
| D-06 | Demonstrate React, FastAPI and PostgreSQL locally. Public hosting and a domain are outside the submission. | Hưng | Confirmed 3 Dec · [Setup](../README.md#installation) |
| D-07 | Keep role codes A–F. Record task owner, reviewer and actual contribution in sprint issues and PRs. | All six members | Roster recorded 20 Nov · [Team roles](../docs/DEMO.md#six-review-assignments) |

**History.** On 20 December 2026 we organized the existing [0aaab92](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/0aaab920d0258c1b17e146c25fe5c3b89a757228) implementation with Spec Kit Lean. BR, UC, FR, SC and T labels are retrospective. Original story, acceptance, sprint and decision IDs are unchanged.

[Project constitution](../.specify/memory/constitution.md) · [Definition of Done](../docs/GIT_WORKFLOW.md#definition-of-done) · [Data sources](../docs/data_sources_and_collection_guide.md) · [Known limitations](../docs/testing/TRACEABILITY.md#known-limitations) · [Report](../docs/overall/PROJECT_REPORT.docx) · [Earlier decisions and history](https://github.com/DozenBro/group13-smart-nutrition-fitness/blob/0197b98e0badc60364159491adc53815380c391c/docs/PROJECT_SPEC.md#revision-history-and-sources)
