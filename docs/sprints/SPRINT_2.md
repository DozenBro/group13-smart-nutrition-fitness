# Sprint 2 · Workouts and daily goals

**Goal** — Members select a goal, follow the next session and track consecutive completed days. Admins maintain the exercise catalog. This builds on [Sprint 1 accounts](SPRINT_1.md) and shares daily goals with [Sprint 3 meals](SPRINT_3.md).

**Outcome** — The lead marked WBS 2.1–2.8 delivered in the [plan](../overall/GROUP_13_PLAN.xlsx). The team still needs to verify 40 exercises individually and repeat the integrated flow on the proposed release.

[Assignments](#tasks-and-assignments) · [Stories and criteria](../../specs/002-workout/spec.md) · [Technical tasks](../../specs/002-workout/tasks.md) · [Test evidence](../testing/TRACEABILITY.md#sprint-2)

## Tasks and Assignments

| ID | Deliverable | Owner / reviewer | Evidence |
| --- | --- | --- | --- |
| S2-01 | Refine the goal and daily progress flow | Bảo + Đạt / Tá Anh | [Implemented screens](../testing/walkthrough.html). Original prototype unrecorded |
| S2-02 | ERD, migrations, contracts and sequence | Đạt + Tuấn Anh / Hưng | [System design](../design/README.md) |
| S2-03 | Admin catalog and exercise review | Đạt + Bảo / Thắng | [Source comparison](../data_sources_and_collection_guide.md#source-comparison). Individual review required |
| S2-04 | Three templates and insufficient data handling | Đạt / Tá Anh | [Planner tests](../../apps/api/tests/test_workout_logic.py) |
| S2-05 | Schedule and exercise details | Bảo / Đạt | [PR #15](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15) · [Guide](../testing/screens/guide.png) |
| S2-06 | Completion, ownership, retries and streak | Đạt / Tuấn Anh + Hưng | [API tests](../../apps/api/tests/test_workout_api.py) · [Calendar tests](../../apps/api/tests/test_routine.py) |
| S2-07 | Integration, regression and migration checks | Hưng + Tá Anh / Tuấn Anh | [Results](../testing/TRACEABILITY.md#verification-record) |
| S2-08 | Review and prepare Sprint 3 | Tá Anh + Hưng / team | [Feedback and improvements](../DEMO.md#sprint-feedback-and-improvements) · [D-04](../PROJECT_SPEC.md#decision-register) |

**Shared story.** [US-S01 and D-05](../../specs/003-meals-daily-goals/spec.md#us-s01) extend S2-06 through S3-04. [US-W04](../../specs/002-workout/spec.md#us-w04) controls whether a session can be logged.

## Testing and Review

Use U05–U06 in the [workbook](../overall/GROUP_13_PLAN.xlsx). Confirm saved instructions survive a catalog edit. Continue with [daily goals](../../specs/acceptance-criteria/README.md#daily-goals) on the same account.

<details>
<summary>AI assistance and handover history</summary>

- **S2-LOG-001** — The 22 November review covered [PR #9](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/9), catalog data, missing screens and integration defects.
- **S2-LOG-002** — After [PR #19](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/19), AI-assisted checks covered ownership, import, media, saved explanations, retries and the three goals. [Current regression evidence](../testing/TRACEABILITY.md#sprint-2)

</details>
