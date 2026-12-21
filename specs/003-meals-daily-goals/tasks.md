# Sprint 3 · Vietnamese meals and local release

[Requirements](spec.md) · [Technical plan](plan.md) · [Tests](../../docs/TRACEABILITY.md#sprint-3) · [Workbook](../../docs/overall/GROUP_13_PLAN.xlsx) · [All sprints](../README.md#feature-index)

The meal flow is implemented. WBS 3.1–3.7 includes the food review. WBS 4.1–4.2 covers release acceptance. Use [U06–U09](../acceptance-criteria/README.md#daily-goals) and the [release checklist](../../docs/demo/DEMO.md#release-checklist).

**Owner / reviewer** · Sprint status reflects delivery. See the [submission review](../../docs/TRACEABILITY.md#submission-review) for verification results.

## S3-01. Rules and fixtures
**Thắng + Bảo / Tá Anh** · Implemented. See [US-M01](spec.md#us-m01).

- [x] T302 [US-M01] Define the 60 FR-302 meal options (21 dishes and 39 sets) in `data/meal_portions.json` and compare fixture totals in `apps/api/tests/test_meals.py`.

## S3-02. Food API, schema and seed
**Thắng + Tuấn Anh / Đạt** · Technical work implemented. [Source comparison](../../docs/DATA_SOURCES.md#source-comparison).

- [x] T301 [US-AD03] Implement FR-301 import and catalog permissions in `apps/api/nutrition/seed_foods.py` and `apps/api/nutrition/foods.py`.
- [x] T308 [US-AD03] Hưng completed the food catalog review. WBS 3.2 has 60 eligible portions. All 39 bundle totals were recomputed. [Evidence](../../docs/TRACEABILITY.md#submission-review)

## S3-03. Selection and saved plans
**Thắng + Bảo / Đạt** · Implemented and tested · [Plan tests](../../apps/api/tests/test_meals.py#L134)

- [x] T303 [US-M01] Select and persist FR-302 menus in `apps/api/nutrition/planner.py` and `apps/api/nutrition/meals.py` after T301–T302.

## S3-04. Meal completion and shared streak
**Thắng + Đạt / Tuấn Anh** · Implemented and tested · [Calendar tests](../../apps/api/tests/test_meals.py#L221) · [S2-06](../002-workout/tasks.md#s2-06-session-completion-and-streak) supplies the workout result.

- [x] T304 [US-M02] Enforce FR-303 replacement and logging in `apps/api/nutrition/meals.py` and `apps/web/src/shared/routine.js` after T303.
- [x] T305 [US-S01] Combine FR-304 daily goals in `apps/api/routine.py` with workout completion and T304 (S2-06, S3-04).

## S3-05. Challenges
**Future backlog** · US-C01 deferred under [D-04](../README.md#decision-register).

## S3-06. Regression
**Hưng + team / Tuấn Anh** · Automated and browser checks passed locally · [Recorded checks](../../docs/TRACEABILITY.md#verification-record).

- [x] T306 [US-S01] Exercise SC-301 and SC-302 using `apps/api/tests/test_meals.py` and `apps/web/tests/daily-summary.test.js`.

## S3-07. Setup and demo
**Hưng + Tá Anh / Bảo** · [Setup and recovery instructions](../../docs/demo/DEMO.md#local-backup-and-recovery) tested locally.

- [x] T307 [US-M01] Document local setup and rehearsal in `README.md` and `docs/demo/DEMO.md`.

## S3-08. Final acceptance
**Hưng + Tá Anh / team** · U01–U12 passed. The lead confirmed Hưng’s results and approved the local submission · [Acceptance steps](../../docs/TRACEABILITY.md#member-walkthrough).

- [x] T309 [US-M02] U07–U11 passed, including the second-machine check. The lead approved the local submission under U12. [Evidence](../../docs/TRACEABILITY.md#submission-review)

<details>
<summary>AI assistance and handover history</summary>

- **S3-LOG-001** — Reviewed the [catalog groundwork](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/6) and [screen](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15).
- **S3-LOG-002** — AI-assisted testing from `59d8c03` covered menu generation, retry, Admin editing, catalog pagination and mobile layouts. A separate database restore matched counts and checksums across 14 tables.
- **S3-LOG-003** — [PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20) integrated account demo days, the new folder structure and [candidate checks](../../docs/TRACEABILITY.md#verification-record).

</details>
