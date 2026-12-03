# Sprint 2 Workout Planning and Streaks

**Draft 0.4 · 3 December 2026 · Implementation in progress, acceptance pending**

Read the [main specification](../PROJECT_SPEC.md) and the authentication/ownership sections of [Sprint 1](SPRINT_1.md). This draft expands WBS 2.1–2.8 for refinement. Named owners and reviewers follow the main specification roster. Task acknowledgements, reviewer availability, dates, and algorithms require confirmation.

**Current implementation.** The workout API, six workout tables, goal templates, completion and streak logic are on `main`. Merge `5afbbf9` added Member exercise browsing, plan generation, workout completion and the streak display. Shared session authentication, Admin catalog screens, data review and browser acceptance remain open. [PR #15](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15) · [Workout screen](../../frontend/src/components/WorkoutsView.jsx)

## Goal and Dependencies

**Demo flow** — Member selects a goal → receives a saved schedule → views session details → records completion → sees the correct streak.

The integrated flow uses Sprint 1 accounts and ownership. Exercise data, prototypes, templates, and independent algorithm tests can be prepared while authentication is being completed.

| Item | Value |
| --- | --- |
| Workout module owner | Đạt |
| Demo commit / review result | Unavailable |
| Inputs from Sprint 1 | Authentication, ownership, migrations, and CI |

## User Stories and Acceptance Criteria

The story and task status entries below preserve the original sprint plan. For the shipped behavior at `5afbbf9`, see [Implemented workout API and schema](#implemented-workout-api-and-schema).

### US-AD02 Manage the Exercise Catalog

**As an Admin, I want to manage exercises and categories so that the system has data for workout planning.** Owner Đạt, collaborating with Bảo, reviewer Tuấn Anh. Status Not started. WBS 2.3.

- **AC1** Admins create, read, update, and delete/archive exercises and categories according to the agreed policy.
- **AC2** Names, categories, equipment, difficulty, instructions, activity units, and sources are validated against the data template.
- **AC3** Members calling administration APIs are rejected. Exercise edits retain the content of existing plans and logs.
- **AC4** A reviewed seed dataset is imported. The internal delivery target is at least 40 reviewed exercises (S2-D04).

### US-W01 Obtain and View a Goal-Based Plan

**As a Member, I want a schedule matching my goal so that I know what to do each day.** Owner Đạt, collaborating with Bảo, reviewer Tá Anh. Status Not started. WBS 2.4–2.5.

- **AC1** Weight loss, muscle gain, and maintenance each produce a valid plan when enough data is available.
- **AC2** The plan specifies days/sessions, exercises, sets, and repetitions or duration according to the agreed template.
- **AC3** Missing or invalid goals are rejected. Insufficient matching exercises produce a clear message.
- **AC4** Plans are saved, readable after refresh, and accessible only by their owner.
- **AC5** Exercise selection can be explained using its rule/template. Changes to an existing plan follow S2-D01.

### US-W04 Record Workout Completion

**As a Member, I want to mark a workout session complete so that my activity is recorded.** Owner Đạt, collaborating with Bảo, reviewer Tuấn Anh. Status Not started. WBS 2.6.

- **AC1** Only the owner can complete a session on an allowed date.
- **AC2** The saved completion state persists after refresh.
- **AC3** Double clicks, retries, and two concurrent requests create only one completion for the same session.
- **AC4** Save failures do not display false success. Logs and activity data remain consistent when an operation fails.
- **AC5** Activity dates follow the agreed rule so Sprint 3 can reuse it.

### US-S01 View the Activity Streak

**As a Member, I want to view consecutive active days so that I can track my habits.** Owner Đạt, reviewer Hưng. Status Not started. WBS 2.6, extended in 3.4.

- **AC1** Completing multiple sessions on one date contributes one active day.
- **AC2** Consecutive active dates extend the streak. After a full missed date, the next activity starts a new streak.
- **AC3** Before today's first activity, display the state defined by S2-D03 without treating today as already missed.
- **AC4** Tests cover the first day, duplicate dates, consecutive dates, missed dates, midnight, and concurrent requests.
- **AC5** The streak can be reconciled with logs. Private data is accessible only to its account owner.

## Rules and Decisions

| ID | Release rule | Verification owner |
| --- | --- | --- |
| S2-D01 | Keep the three templates in `backend/workout.py`. Weight loss and muscle gain use four sessions, maintenance uses three. Fill from approved active exercises. Regeneration archives the previous plan and preserves its sessions and logs. The Member generates the next plan explicitly. | Baseline set 3 December. Đạt verifies all three goals. |
| S2-D02 | Keep category, name, equipment, difficulty, instructions, prescription unit, goals, source and review status. Archive catalog entries and preserve saved session items and logs. | Baseline set 3 December. Đạt and Tuấn Anh verify historical reads after a catalog change. |
| S2-D03 | Use the server completion date in UTC+7. A repeated completion counts once. Retain yesterday’s streak until today ends. A missed full day breaks the sequence. No backdating or undo. | Adopted under D-05. Đạt verifies midnight, repeats and missed dates. |
| S2-D04 | Use at least 40 individually reviewed exercises as the team delivery target. The 150 imported records are the review pool. | Internal target set 3 December. Đạt records the reviewed subset and sources. |

**Streak calculation** — Obtain distinct dates with valid activity. If today is active, count the sequence ending today. Otherwise, if yesterday is active, retain the sequence ending yesterday. Other cases return 0. A new activity after a missed date starts a streak of 1.

Use S2-D03 as the expected behavior. Tests use a fixed clock. Sprint 3 references this rule when adding meals.

## Design and Planned Contracts

### Implemented workout API and schema

All paths in this table share the `/api` prefix. FastAPI routes handle requests and persistence. The workout module selects exercises from approved catalog entries and calculates the streak from distinct activity dates. The router currently trusts caller-supplied identity and role. Tuấn Anh and Đạt must connect Sprint 1 session authentication before accepting owner or Admin isolation. [Routes](../../backend/workout_api.py) · [Schemas](../../backend/schemas/workout.py) · [Workout rules](../../backend/workout.py)

| Story and criteria | Method and path | Result |
| --- | --- | --- |
| [US-AD02 AC1–AC3](#us-ad02-manage-the-exercise-catalog) | `GET /exercise-categories`, `GET /exercises`, `GET /admin/exercises` | Member lists show active categories and approved, active exercises in active categories. The Admin list can include archived exercises. |
| [US-AD02 AC1, AC4](#us-ad02-manage-the-exercise-catalog) | `POST /admin/exercise-categories`, `PUT` or `DELETE /admin/exercise-categories/{category_id}`<br>`POST /admin/exercises`, `PUT` or `DELETE /admin/exercises/{exercise_id}`, `POST /admin/exercises/import` | Creation returns 201, edits return 200 and archival returns 204. A category with active exercises returns 409 on archival. Import returns counts for created and skipped exercises. |
| [US-W01 AC1–AC5](#us-w01-obtain-and-view-a-goal-based-plan) | `POST /workout-plans`, `GET /workout-plans/current`, `GET /workout-plans/{plan_id}` | A request such as `{"goal":"maintenance"}` replaces any active plan and returns 201 with sessions and prescribed items. Missing or invalid goals and insufficient catalog data return 422. A missing or inaccessible plan returns 404. |
| [US-W04 AC1–AC5](#us-w04-record-workout-completion), [US-S01 AC1–AC5](#us-s01-view-the-activity-streak) | `POST /workout-sessions/{session_id}/complete`, `GET /streak` | Completion returns the session ID, activity date, duplicate flag and streak. An archived plan returns 409 on completion. The streak read returns `current_streak`, `active_today`, `last_active_date` and `as_of`. |

```mermaid
erDiagram
    exercise_categories ||--o{ exercises : groups
    exercises ||--o{ plan_items : supplies
    workout_plans ||--o{ workout_sessions : schedules
    workout_sessions ||--o{ plan_items : prescribes
    workout_sessions ||--o{ workout_logs : records
```

`workout_plans.user_id` and `workout_logs.user_id` are integer owner IDs without foreign keys to `users`. A partial unique index permits one active plan per user. A plan item retains the exercise name, instructions and prescription. Each user/session pair has at most one completion row. The workout migration also changes measurement ownership constraints. PostgreSQL migration review remains pending. [SQLAlchemy models](../../backend/models.py) · [Workout migration](../../migrations/versions/3df7e9b8317c_add_workout_tables.py)

```mermaid
sequenceDiagram
    participant UI as Workout screen
    participant API as Workout API
    participant DB as PostgreSQL
    UI->>API: Complete a saved session
    API->>DB: Find session under this owner and check active plan
    API->>DB: Insert completion with server activity date
    alt First completion
        DB-->>API: Commit succeeded
    else Existing completion
        API->>DB: Roll back attempted insert and read existing log
    end
    API->>DB: Read distinct activity dates for owner
    API-->>UI: Return streak and completion (201 first, 200 repeat)
```

The stored prescription survives catalog edits, while the explanation for an old plan is generated from the current template. Recurrence and permitted completion dates remain open under S2-D01 and S2-D03. [Plan output](../../backend/workout_api.py)

### Exercise Data Template

`id`, `name`, `category`, `equipment`, `difficulty`, `instructions`, `goal_tags`, `source`, `review_status`. Prescriptions such as sets/reps/duration belong in templates or plan items where appropriate. Each batch has separate data-entry and review owners.

## Tasks and Assignments

| Task | Deliverable | Assigned owner / reviewer | Dependencies | Due | Status | Issue/PR |
| --- | --- | --- | --- | --- | --- | --- |
| S2-01 | Prototype and story/workout/streak rule refinement | Bảo + Đạt / Tá Anh | Sprint 1 feedback | To be filled | Not started | Not created |
| S2-02 | ERD v2, migrations, contracts, and sequence diagram | Đạt + Tuấn Anh / Hưng | S2-D01–S2-D03 | To be filled | Not started | Not created |
| S2-03 | Admin catalog and reviewed seed dataset | Đạt + Bảo / Thắng | S2-02, S2-D04 | To be filled | Not started | Not created |
| S2-04 | Plan generation and tests for three goals/insufficient data | Đạt / Tá Anh | S2-02, trial data | To be filled | Not started | Not created |
| S2-05 | Weekly schedule and plan details from the API | Bảo / Đạt | S2-02 contracts, S2-04 | To be filled | Not started | Not created |
| S2-06 | Completion/streak logic and duplicate/date/permission tests | Đạt / Tuấn Anh + Hưng | S2-04, S2-D03 | To be filled | Not started | Not created |
| S2-07 | Integration, Sprint 1 regression, and data-preserving migration tests | Hưng + Tá Anh / Tuấn Anh | Integrated flow | To be filled | Not started | Not created |
| S2-08 | Review, feedback, challenge decision, and Sprint 3 planning | Tá Anh + Hưng / whole team | S2-07, D-04 | To be filled | Not started | Not created |

## Testing and Review

[API test cases](../../tests/test_workout_api.py) cover catalog changes, plan generation, persisted items, repeated completion and owner-scoped reads with fixture identities. [Workout logic cases](../../tests/test_workout_logic.py) cover templates and streak dates. Live acceptance with real sessions remains pending.

**Live handoff (pending).** For S2-07, Hưng and Tá Anh run the merged UI against a disposable PostgreSQL database after shared authentication is integrated. Tuấn Anh reviews. Sign in with two fictional Members, save a plan, reload it, complete one session twice, and confirm one log and one active day. Check that the other Member cannot read or complete that session. Record the commit, workout-session IDs, expected and observed responses, and UI result against US-W01 AC4, US-W04 AC1–AC3 and US-S01 AC1/AC5. Use S2-D03 for midnight and backdating checks.

| Story | Required checks | Acceptance evidence recorded in the original plan |
| --- | --- | --- |
| US-AD02 | Admin CRUD, Member denial, repeat seed import, history after edits/deletion | None yet |
| US-W01 | Three goals, invalid/empty goal, insufficient exercises, refresh, another user's plan | None yet |
| US-W04 | Success, retries, concurrency, invalid dates, transaction failure | None yet |
| US-S01 | Duplicate/consecutive/missed dates, midnight, no activity yet today | None yet |
| Regression | Authentication/health still pass, migration preserves old data | None yet |

- [ ] Apply the [shared Definition of Done](../PROJECT_SPEC.md#definition-of-done) to each task/story.
- [ ] Demonstrate goal → plan → completion → streak, then retries and invalid input.
- [ ] Explain the rules, sequence diagram, tests, and CI for the demonstrated commit.
- [ ] Record D-04 before including challenges in Sprint 3.
- [ ] Record actual feedback and one improvement for the next sprint.

## Work Log and AI Handover

Use the [shared prompt](../PROJECT_SPEC.md#shared-ai-prompt). No Sprint 2 work session has been confirmed yet.

| Log | Date / member | Task | Result | Commit/PR/test | Reviewer and conclusion |
| --- | --- | --- | --- | --- | --- |
| None yet | To be filled | To be filled | To be filled | To be filled | To be filled |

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
| 0.4 | 3 December 2026 | Describe the merged workout UI, API contracts, relational model and completion flow at `5afbbf9` | Source review only. Team decisions and live acceptance pending. |
