# Sprint 2 · Workouts and daily goals

**Goal** — Members select a goal, follow the next session and track consecutive completed days. Admins maintain the exercise catalog. This builds on [Sprint 1 accounts](SPRINT_1.md) and shares daily goals with [Sprint 3 meals](SPRINT_3.md).

**Outcome** — The lead marked WBS 2.1–2.8 delivered in the [plan](../overall/GROUP_13_PLAN.xlsx). The team still needs to verify 40 exercises individually and repeat the integrated flow on the proposed release.

[Tasks](#tasks-and-assignments) · [Acceptance criteria](#user-stories-and-acceptance-criteria) · [Templates](#rules-and-decisions) · [Test evidence](../testing/TRACEABILITY.md#sprint-2)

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

## User Stories and Acceptance Criteria

### US-AD02 Manage the Exercise Catalog

As an Admin, I want to manage exercises and categories so that the system has data for workout planning.

- **AC1 · Verified in API tests** — Admins can create, read, update and archive exercises and categories. An active exercise prevents archiving its category.
- **AC2 · Verified in API tests** — Validate the name, category, equipment, difficulty, instructions, activity unit, goal tags and source.
- **AC3 · Verified in API tests** — Member calls to Admin routes are denied. Editing an exercise preserves existing plan items, including their saved media links.
- **AC4 · Data review required** — Review at least 40 of the 150 imported exercises individually (S2-D04).

### US-W01 Obtain and View a Goal-Based Plan

As a Member, I want a schedule matching my goal so that I know what to do each day.

- **AC1 · Verified in tests** — Weight loss, muscle gain, and maintenance each produce a valid plan when enough data is available.
- **AC2 · Verified in tests** — Sessions, exercises, sets, repetitions or duration and rest follow S2-D01.
- **AC3 · Verified in tests** — Missing or invalid goals are rejected. Insufficient matching exercises produce a clear message.
- **AC4 · Verified in API tests and Edge** — Saved plans persist after refresh. Another Member cannot read the plan.
- **AC5 · Verified in API tests** — The saved explanation survives later template changes. A legacy plan reports when the original rule was not recorded.

### US-W04 Record Workout Completion

As a Member, I want to mark a workout session complete so that my activity is recorded.

- **AC1 · Verified in API tests** — Only the owner can complete a session on the active plan. The server chooses the date.
- **AC2 · Verified in Edge** — Completion survives a refresh.
- **AC3 · Verified in tests** — Repeating the same session on the active plan returns the original log and cannot add another completion.
- **AC4 · Verified in API tests and Edge** — A failed save leaves the session incomplete. A successful retry persists.
- **AC5 · Verified in tests** — Activity dates use the S2-D03 rule.

### US-S01 View the Activity Streak

As a Member, I want to view consecutive active days so that I can track my habits.

- **AC1** — Require three meals and one scheduled workout on training days. A partial day earns zero credit.
- **AC2** — Rest days require three meals alone. Reject new workouts on rest days, out of sequence and after a workout on the same day.
- **AC3** — A completed day advances the demo date immediately, once. The earned streak remains visible on the next day.
- **AC4** — Repeated submissions, replacement plans, page refreshes and new logins preserve the account’s progress.
- **AC5** — When the real Vietnam date skips past an unfinished demo day the streak becomes zero. Other accounts keep their own dates and progress.

## Rules and Decisions

**S2-D01 · Templates.** The [planner](../../apps/api/workouts/planner.py) filters by goal, interleaves categories and rotates through the result. A session needs enough distinct exercises. Timed exercises use seconds instead of repetitions.

| Goal | Sessions per plan | Exercises per session | Sets | Reps or seconds per set | Rest |
| --- | --- | --- | --- | --- | --- |
| Weight loss | 4 | 5 | 3 | 15 reps or 40 s | 30 s |
| Muscle gain | 4 | 6 | 4 | 8 reps or 30 s | 90 s |
| Maintenance | 3 | 5 | 3 | 12 reps or 30 s | 60 s |

- **S2-D02** — Use active, approved exercises in active categories. The saved plan retains instructions, prescription and media. Older plans missing the original explanation show their session count. The Member explicitly generates a new plan, which archives the old one.
- **S2-D03** — A first saved workout plan or menu starts day 1. Odd days are training days and even days are rest days across week boundaries. Only the next unfinished session is eligible. Finishing a plan or changing goals leaves the account calendar intact. [D-05](../PROJECT_SPEC.md#decision-register)
- **S2-D04** — Imported approvals are seed values. The reviewer checks source, movement, goal tags, prescription and media in **Exercise checks**.

## Testing and Review

Repeat U05–U06 and U08–U09 in the [workbook](../overall/GROUP_13_PLAN.xlsx). Generate Maintenance, open **Details & guide** and complete Session 1. Change the goal and verify a second workout is blocked. Finish all three meals. Check that the next day is a rest day with a streak of one.

<details>
<summary>AI assistance and handover history</summary>

- **S2-LOG-001** — The 22 November review covered [PR #9](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/9), catalog data, missing screens and integration defects.
- **S2-LOG-002** — After [PR #19](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/19), AI-assisted checks covered ownership, import, media, saved explanations, retries and the three goals. [Current regression evidence](../testing/TRACEABILITY.md#sprint-2)

</details>
