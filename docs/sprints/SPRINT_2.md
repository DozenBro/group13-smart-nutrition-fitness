# Sprint 2 Workout Planning and Streaks

**Integrated candidate a9d2a5f** · [PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20) · [Test matrix](../testing/TRACEABILITY.md#sprint-2) · [Full schema](../design/schema.png)

Read the [main specification](../PROJECT_SPEC.md) and the authentication and ownership sections of [Sprint 1](SPRINT_1.md). This file covers WBS 2.1–2.8.

**Delivery and acceptance.** The project lead marked WBS 2.1–2.8 Complete in the [plan](../GROUP_13_PLAN.xlsx). The story and task labels below describe the remaining independent checks. The review of 40 exercises, original design evidence and the final build walkthrough are tracked separately.

**Member walkthrough.** Generate a Maintenance plan in **Workouts**. Inspect the seven-day training and rest schedule, then open **Details & guide**. Complete Session 1. Only one session can be logged today, even after changing the goal. Finish three meals to enter the rest day. **Plan progress** counts sessions in this plan. Admins edit exercises in **Admin console → Exercise catalog**.

**Demo status.** All three goals, completion, retry and streak worked in the local build. The Admin catalog opens with 150 imported exercises. Đạt and Thắng still need to document individual review of at least 40 exercises and check the external media used in the demo.

## Goal and Dependencies

**Demo flow** — Member selects a goal → receives a saved schedule → views session details → records completion → sees the correct streak.

The API uses Sprint 1 Bearer sessions. Each Member reads and completes their own plan. Only Admins can change the exercise catalog.

| Item | Value |
| --- | --- |
| Workout module owner | Đạt |
| Code and review | Local fixes on `48f1940` after the PR #19 baseline. The team records review on the submission commit. |
| Inputs from Sprint 1 | Authentication, ownership, migrations, and CI |

## User Stories and Acceptance Criteria

See the [calendar tests](../../apps/api/tests/test_routine.py), [workout rules tests](../../apps/api/tests/test_workout_logic.py), [PostgreSQL API tests](../../apps/api/tests/test_workout_api.py) and [local verification record](../PROJECT_STATUS.md#repository-and-verification).

**Verified** identifies evidence at the stated layer. **Partial** identifies an outstanding check. Story acceptance also requires the [Definition of Done](../PROJECT_SPEC.md#definition-of-done).

### US-AD02 Manage the Exercise Catalog

**As an Admin, I want to manage exercises and categories so that the system has data for workout planning.** Owner Đạt, collaborating with Bảo, reviewer Tuấn Anh. Delivery complete. Independent checks below. WBS 2.3.

**Current implementation.** The Admin editor starts new entries as pending. Import rejects archived categories. Goal filtering runs before the result limit. A normal restart preserves renamed exercises. The generated seed can retain earlier approval flags, so record the human review separately.

- **AC1 · Verified in API tests** — Admins can create, read, update and archive exercises and categories. An active exercise prevents archiving its category.
- **AC2 · Verified in API tests** — Validate the name, category, equipment, difficulty, instructions, activity unit, goal tags and source.
- **AC3 · Verified in API tests** — Member calls to Admin routes are denied. Editing an exercise preserves existing plan items, including their saved media links.
- **AC4 · Partial (150 seed entries, human review pending)** A reviewed seed dataset is imported. The internal delivery target is at least 40 reviewed exercises (S2-D04).

### US-W01 Obtain and View a Goal-Based Plan

**As a Member, I want a schedule matching my goal so that I know what to do each day.** Owner Đạt, collaborating with Bảo, reviewer Tá Anh. Delivery complete. Independent checks below. WBS 2.4–2.5.

**Current implementation.** Generating a plan archives the previous one. New plans retain the original template description and selection rule. Earlier plans show their actual number of sessions when the original description is unavailable.

- **AC1 · Verified (backend tests)** Weight loss, muscle gain, and maintenance each produce a valid plan when enough data is available.
- **AC2 · Verified in tests** — Sessions, exercises, sets, repetitions or duration and rest follow S2-D01.
- **AC3 · Verified (backend tests)** Missing or invalid goals are rejected. Insufficient matching exercises produce a clear message.
- **AC4 · Verified in API tests and Edge** — Saved plans persist after refresh. Another Member cannot read the plan.
- **AC5 · Verified in API tests** — The saved explanation survives later template changes. A legacy plan reports when the original rule was not recorded.

### US-W04 Record Workout Completion

**As a Member, I want to mark a workout session complete so that my activity is recorded.** Owner Đạt, collaborating with Bảo, reviewer Tuấn Anh. Delivery complete. Independent checks below. WBS 2.6.

**Current implementation.** The server records one log per Member and session, using the account’s current demo date. Retry returns the existing log.

- **AC1 · Verified in API tests** — Only the owner can complete a session on the active plan. The server chooses the date.
- **AC2 · Verified in Edge** — Completion survives a refresh.
- **AC3 · Verified on PostgreSQL** — Two simultaneous requests for the same session returned 201 and 200 with one log. The check passed for all three sessions of a maintenance plan.
- **AC4 · Verified in API tests and Edge** — A failed save leaves the session incomplete. A successful retry persists.
- **AC5 · Verified in tests** — Activity dates use the S2-D03 rule.

### US-S01 View the Activity Streak

**As a Member, I want to view consecutive active days so that I can track my habits.** Owner Đạt, reviewer Hưng. Delivery complete. Independent checks below. WBS 2.6, extended in 3.4.

**Current implementation.** [Daily goals](../../apps/api/routine.py) combine the current menu and the account’s workout log. The account can finish consecutive demo days without changing the system clock.

- **AC1** — Require three meals and one scheduled workout on training days. A partial day earns zero credit.
- **AC2** — Rest days require three meals alone. Reject new workouts on rest days, out of sequence and after a workout on the same day.
- **AC3** — A completed day advances the demo date immediately, once. The earned streak remains visible on the next day.
- **AC4** — Repeated submissions, replacement plans, page refreshes and new logins preserve the account’s progress.
- **AC5** — When the real Vietnam date skips past an unfinished demo day the streak becomes zero. Other accounts keep their own dates and progress.

## Rules and Decisions

| ID | Release rule | Verification owner |
| --- | --- | --- |
| S2-D01 | Keep the three templates in `apps/api/workouts/planner.py`. Weight loss and muscle gain use four sessions, maintenance uses three. Fill from approved active exercises. Regeneration archives the previous plan and preserves its sessions and logs. The Member generates the next plan explicitly. | Baseline set 3 December. Đạt verifies all three goals. |
| S2-D02 | Keep category, name, equipment, difficulty, instructions, prescription unit, goals, source and review status. Archive catalog entries and preserve saved session items and logs. | Baseline set 3 December. Đạt and Tuấn Anh verify historical reads after a catalog change. |
| S2-D03 | Alternate training and rest from day 1, including across week boundaries. The next incomplete session is eligible on a training day. Replacing a plan cannot unlock another workout. | D-05 · Verify retries, day rollover and missed days. |
| S2-D04 | Use at least 40 individually reviewed exercises as the team delivery target. The 150 imported records are the review pool. | Internal target set 3 December. Đạt records the reviewed subset and sources. |

**Streak calculation** — The account stores its start date, latest completed demo date and streak length. Use the later of the real date in UTC+7 and the day after the last completion. Award a day only when all goals are met. A full missed day breaks the sequence.

Use S2-D03 as the expected behavior. Tests use a fixed clock. Sprint 3 references this rule when adding meals.

## Design and Planned Contracts

### Implemented workout API and schema

All paths below share the `/api` prefix. The API resolves the account and role from the session and selects approved exercises from active categories. [Routes](../../apps/api/workouts/routes.py) · [Schemas](../../apps/api/workouts/schemas.py) · [Workout rules](../../apps/api/workouts/planner.py)

| Story and criteria | Method and path | Result |
| --- | --- | --- |
| [US-AD02 AC1–AC3](#us-ad02-manage-the-exercise-catalog) | `GET /exercise-categories`, `GET /exercises`, `GET /admin/exercises` | Member lists show active categories and approved, active exercises in active categories. The Admin list can include archived exercises. |
| [US-AD02 AC1, AC4](#us-ad02-manage-the-exercise-catalog) | `POST /admin/exercise-categories`, `PUT` or `DELETE /admin/exercise-categories/{category_id}`<br>`POST /admin/exercises`, `PUT` or `DELETE /admin/exercises/{exercise_id}`, `POST /admin/exercises/import` | Creation returns 201, edits return 200 and archival returns 204. A category with active exercises returns 409 on archival. Import returns counts for created and skipped exercises. |
| [US-W01 AC1–AC5](#us-w01-obtain-and-view-a-goal-based-plan) | `POST /workout-plans`, `GET /workout-plans/current`, `GET /workout-plans/{plan_id}` | A request such as `{"goal":"maintenance"}` replaces any active plan and returns 201 with sessions and prescribed items. Missing or invalid goals and insufficient catalog data return 422. A missing or inaccessible plan returns 404. |
| [US-W04 AC1–AC5](#us-w04-record-workout-completion), [US-S01 AC1–AC5](#us-s01-view-the-activity-streak) | `POST /workout-sessions/{session_id}/complete`, `GET /streak` | Completion returns `day_advanced`, `as_of`, the original activity date and updated streak. Reject blocked sessions with 409. `GET /streak` supplies the current demo day, day type and remaining goal inputs. |

```mermaid
erDiagram
    users ||--o{ workout_plans : owns
    users ||--o{ workout_logs : records
    exercise_categories ||--o{ exercises : groups
    exercises ||--o{ plan_items : supplies
    workout_plans ||--o{ workout_sessions : schedules
    workout_sessions ||--o{ plan_items : prescribes
    workout_sessions ||--o{ workout_logs : records
```

`workout_plans.user_id` and `workout_logs.user_id` reference `users.id`. A partial unique index allows one active plan per user. A user/session pair has at most one completion. Plan items store the prescription, instructions, exercise name and media links. [Models](../../apps/api/core/models.py) · [Ownership and media migration](../../apps/api/migrations/versions/d4e5f6a7b8c9_restore_ownership_and_plan_media.py) · [Plan explanation migration](../../apps/api/migrations/versions/e5f6a7b8c9d0_store_plan_explanation.py)

```mermaid
sequenceDiagram
    participant UI as Workout screen
    participant API as Workout API
    participant DB as PostgreSQL
    UI->>API: Complete a saved session
    API->>DB: Lock account, verify ownership and active plan
    alt Existing completion
        API-->>UI: Original date and current progress (200)
    else New session
        API->>DB: Check training day, order and daily limit
        API->>DB: Save log and advance only when all goals are met
        DB-->>API: Commit both together
        API-->>UI: Completion and updated day (201)
    end
```

**Plan length** — A plan contains three or four sessions. The Member starts the next plan explicitly. The demo calendar continues independently of plan changes.

### Exercise Data Template

`id`, `name`, `category`, `equipment`, `difficulty`, `instructions`, `activity_unit`, `goal_tags`, `source`, `image_url`, `video_url`, `review_status`. Prescriptions belong to the template and saved plan. Record the data-entry owner and reviewer separately.

## Tasks and Assignments

| Task | Deliverable | Assigned owner / reviewer | Dependencies | Due | Review evidence | Issue/PR |
| --- | --- | --- | --- | --- | --- | --- |
| S2-01 | Prototype and story/workout/streak rule refinement | Bảo + Đạt / Tá Anh | Sprint 1 feedback | — | In review | [PR #9](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/9); [checkpoint](../PROJECT_STATUS.md) |
| S2-02 | ERD v2, migrations, contracts, and sequence diagram | Đạt + Tuấn Anh / Hưng | S2-D01–S2-D03 | — | In review | [PR #9](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/9); [checkpoint](../PROJECT_STATUS.md) |
| S2-03 | Admin catalog and reviewed seed dataset | Đạt + Bảo / Thắng | S2-02, S2-D04 | — | Data review required | [PR #9](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/9); [checkpoint](../PROJECT_STATUS.md) |
| S2-04 | Plan generation and tests for three goals/insufficient data | Đạt / Tá Anh | S2-02, trial data | — | In review | [PR #9](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/9); [checkpoint](../PROJECT_STATUS.md) |
| S2-05 | Weekly schedule and plan details from the API | Bảo / Đạt | S2-02 contracts, S2-04 | — | In review | [PR #15](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15) merged as `5afbbf9`. Browser acceptance pending. |
| S2-06 | Completion/streak logic and duplicate/date/permission tests | Đạt / Tuấn Anh + Hưng | S2-04, S2-D03 | — | In review | [PR #9](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/9); [checkpoint](../PROJECT_STATUS.md) |
| S2-07 | Integration, Sprint 1 regression, and data-preserving migration tests | Hưng + Tá Anh / Tuấn Anh | Integrated flow | — | In review | [PR #9](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/9); [checkpoint](../PROJECT_STATUS.md) |
| S2-08 | Review, feedback, challenge decision, and Sprint 3 planning | Tá Anh + Hưng / whole team | S2-07, D-04 | — | Scope decided. Link team feedback | — |

## Testing and Review

**Local verification.** Edge used the production React build, FastAPI and temporary PostgreSQL 18. Online media was disabled for these checks. Repeat the demo with the team’s chosen links and record the result on the submitted commit.

| Story | Required checks | Current evidence |
| --- | --- | --- |
| US-AD02 | Admin CRUD, Member denial, repeat imports, catalog edits | API tests passed. Edge opened the Admin catalog. Record independent data review for 40 exercises. |
| US-W01 | Goals, invalid input, insufficient data, history and ownership | Three goals produced 4/4/3 sessions in Edge. API tests cover error paths, access and saved plan explanations. |
| US-W04 | Save, retry, concurrency and failure | Edge recovered from a simulated 503. Three concurrent request pairs each created one log on PostgreSQL. |
| US-S01 | Duplicate dates, yesterday, missed days and midnight | Goal completion tests passed. A session alone earns zero days. Two simultaneous final meal requests advance the account once. |
| Regression | Authentication, health and data preservation | 175 backend tests passed on a9d2a5f. Earlier upgrade, downgrade and re-upgrade preserved earlier records on a temporary PostgreSQL database. |

- [ ] Apply the [shared Definition of Done](../PROJECT_SPEC.md#definition-of-done) to each task/story.
- [x] Exercise the goal → plan → completion → streak flow, retries and invalid input locally.
- [ ] Explain the rules, sequence diagram, tests, and CI for the demonstrated commit.
- [x] Record D-04. Challenges are outside this submission.
- [x] Record the reported navigation and filtering issues and the [implemented improvements](../DEMO.md#sprint-feedback-and-improvements). Team review remains separate.

## Work Log and AI Handover

Use the [shared prompt](../PROJECT_SPEC.md#shared-ai-prompt). Record member verification and approval separately from automated runs.

| Log | Date / member | Task | Result | Commit/PR/test | Reviewer and conclusion |
| --- | --- | --- | --- | --- | --- |
| S2-LOG-001 | 22 November 2026 / AI-assisted source audit requested by user | S2-02/03/04/06/07 | Merged backend/data reviewed; defects and UI gaps remain | PR #9; 143-case suite; PROJECT_STATUS.md | Awaiting owner/reviewer acknowledgement |
| S2-LOG-002 | Local changes after PR #19 / AI-assisted checks | S2-02 to S2-07 | Updated ownership, catalog import, media and plan explanations. Verified three goals, retry and simultaneous completion. | [Local checks](../PROJECT_STATUS.md#repository-and-verification) | Human review to be recorded by the team. |

```text
Log: S2-LOG-[number]
Date, time, and timezone: [actual time]
Member / task / story / issue: [name and IDs]
Starting commit: [commit]
Goal and acceptance criteria: [one outcome and its checks]
AI assistance: [tool/model, request, proposal, or code]
What the member verified or changed: [specific details]
Changed files: [relative paths]
Commands/checks executed and results: [actual results, or not run]
Evidence / PR: [link, or unavailable]
Reviewer and conclusion: [name/conclusion, or awaiting review]
Blockers / next steps: [details]
```

## Revision History

| Version | Date | Change | Confirmation |
| --- | --- | --- | --- |
| 0.1 | 19 November 2026 | Expand WBS 2.1–2.8, retaining story IDs from the execution guide | Draft prepared with AI, awaiting team confirmation |
| 0.2 | 19 November 2026 | Translate into English and update navigation links | Awaiting team review |
| 0.3 | 20 November 2026 | Synchronize named owners and reviewers with the main specification roster | Names supplied by the user; task acknowledgements and reviews pending |
| 0.4 | 22 November 2026 | Reconcile merged Sprint 2 groundwork, evidence, remaining UI/auth/data scope and open defects | Documentation audit; no story acceptance inferred |
| 0.5 | 22 November 2026 | Clarify stored sessions, repeat completion and historical template explanations | S2-D01/D03 awaiting team decision |
| 0.6 | 26 November 2026 | Update individual criteria against main 1661aab and recorded evidence. | Team acceptance pending |
| 0.7 | 3 December 2026 | Describe the merged workout UI, API contracts, relational model and completion flow at `5afbbf9` | Source review only. Team decisions and live acceptance pending. |
