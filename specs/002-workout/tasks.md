# Sprint 2 · Workouts and daily goals

[Requirements](spec.md) · [Technical plan](plan.md) · [Tests](../../docs/testing/TRACEABILITY.md#sprint-2) · [Workbook](../../docs/overall/GROUP_13_PLAN.xlsx) · [All sprints](../README.md#feature-index)

The lead reported WBS 2.1–2.8 delivered. The catalog review and the integrated run on the submission build still need human evidence. [Shared daily goals](../003-meals-daily-goals/spec.md#us-s01) connect S2-06 to S3-04.

**Owner / reviewer** · Sprint status reflects delivery. Open checkboxes identify follow-up work.

## S2-01. Goal and daily progress screens
**Bảo + Đạt / Tá Anh** · [Implemented screens](../../docs/testing/walkthrough.html). Original prototype unrecorded · [T204](#s2-05-schedule-and-exercise-guide) covers the UI.

## S2-02. Schema, migrations and API sequence
**Đạt + Tuấn Anh / Hưng** · [System design](../../docs/design/README.md) · [ERD](../entities/README.md#workouts)

- [x] T202 [US-W01] Store snapshots in `apps/api/core/models.py` (FR-201).

## S2-03. Admin catalog and exercise review
**Đạt + Bảo / Thắng** · [Source comparison](../../docs/data_sources_and_collection_guide.md#source-comparison). Individual review required

- [x] T201 [US-AD02] Enforce FR-201 in `apps/api/workouts/routes.py`.
- [ ] T208 [US-AD02] Đạt and Thắng record the [individual exercise checks](../../docs/data_sources_and_collection_guide.md#record-the-independent-review) for FR-204 and SC-203 in `docs/overall/GROUP_13_PLAN.xlsx`.

## S2-04. Templates and insufficient data
**Đạt / Tá Anh** · [Planner tests](../../apps/api/tests/test_workout_logic.py)

- [x] T203 [US-W01] Apply FR-202 in `apps/api/workouts/planner.py`.

## S2-05. Schedule and exercise guide
**Bảo / Đạt** · [PR #15](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15) · [Guide](../../docs/testing/screens/guide.png)

- [x] T204 [US-W01] Display schedules and guides in `apps/web/src/features/workouts/WorkoutsView.jsx` (S2-01, S2-05). On return from another tab, follow the next unfinished session if the account day changed. Preserve the All sessions filter. See [regression coverage](../../apps/web/tests/daily-summary.test.js).

## S2-06. Session completion and streak
**Đạt / Tuấn Anh + Hưng** · [API tests](../../apps/api/tests/test_workout_api.py) · [Calendar tests](../../apps/api/tests/test_routine.py) · [T305](../003-meals-daily-goals/tasks.md#s3-04-meal-completion-and-shared-streak) combines both planners.

- [x] T205 [US-W04] Enforce FR-203 in `apps/api/workouts/routes.py`.

## S2-07. Integration, regression and migration checks
**Hưng + Tá Anh / Tuấn Anh** · [Results](../../docs/testing/TRACEABILITY.md#verification-record)

- [x] T206 [US-W01] Check SC-201 template shape using synthetic exercises in `apps/api/tests/test_workout_logic.py`.
- [x] T207 [US-W04] Cover SC-202 in `apps/api/tests/test_workout_api.py`.

## S2-08. Sprint review and handover
**Tá Anh + Hưng / team** · [Feedback and improvements](../../docs/DEMO.md#sprint-feedback-and-improvements) · [D-04](../README.md#decision-register)

- [ ] T209 [US-W01] Run SC-201 on the shipped catalog without a profile, repeat [U05–U06](../../docs/testing/TRACEABILITY.md#member-walkthrough) with US-W04 and record findings in `docs/overall/GROUP_13_PLAN.xlsx`.

<details>
<summary>AI assistance and handover history</summary>

- **S2-LOG-001** — The 22 November review covered [PR #9](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/9), catalog data, missing screens and integration defects.
- **S2-LOG-002** — After [PR #19](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/19), AI-assisted checks covered ownership, import, media, saved explanations, retries and the three goals. [Current regression evidence](../../docs/testing/TRACEABILITY.md#sprint-2)

</details>
