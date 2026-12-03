# Sprint 3 Vietnamese Meals and Release

**Draft 0.4 · 3 December 2026 · Implementation in progress, acceptance pending**

Read the [main specification](../PROJECT_SPEC.md), TDEE/ownership in [Sprint 1](SPRINT_1.md), and streak/completion in [Sprint 2](SPRINT_2.md). Scope follows WBS 3.1–3.7. Final acceptance references WBS 4.1–4.2.

**Current implementation.** The food table and migration, catalog API, importer and seeder are on `main`. Merge `5afbbf9` added a food catalog screen for listing, filtering, creating and archiving rows. Editing, Admin authorization, meal generation, completion and release remain open. [PR #15](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15) · [Food screen](../../frontend/src/components/FoodsView.jsx)

## Goal and Dependencies

**Demo flow** — Member has a profile and energy target → enters preferences/budget → receives a meal plan → records completion → activity/streak updates. The acceptance environment for the complete health → workout → meal flow is local.

Reuse Sprint 1 authentication/profile data and Sprint 2 date/streak rules. Data collection and independent meal-algorithm experiments can start early. Names follow the main specification roster. The team must record task acknowledgements, reviewer availability, actual status, and dates below.

| Item | Value |
| --- | --- |
| Demo environment | Local PostgreSQL and web application (D-06) |
| Local release coordination | Hưng coordinates the demo with Tá Anh |

## User Stories and Acceptance Criteria

The story and task status entries below preserve the original sprint plan. See [Implemented food catalog](#implemented-food-catalog) for the shipped operations and [Proposed meal schema and API](#proposed-meal-schema-and-api-for-review) for the outstanding contracts.

### US-AD03 Manage Vietnamese Foods

**As an Admin, I want to manage foods and nutrition data so that meal suggestions use reliable catalog information.** Owner Thắng, collaborating with Bảo, reviewer Tá Anh. Status Not started. WBS 3.2.

- **AC1** Admins create, read, update, and delete/archive foods according to the agreed history-preservation policy.
- **AC2** Every food includes portion, kcal, protein/carbohydrate/fat, and price in VND on the same portion basis, with nutrition sources and price context.
- **AC3** Missing units or invalid data are rejected. Members calling administration APIs are rejected.
- **AC4** A reviewed seed dataset is available, with a team delivery target of at least 60 reviewed foods (S3-D03). Reimporting it creates no duplicates.
- **AC5** Food edits/deletion preserve the content of previously saved plans.

### US-M01 Obtain and View Meal Suggestions

**As a Member, I want Vietnamese meal suggestions based on energy targets, preferences, and budget so that plans reflect my choices.** Owner Thắng, collaborating with Bảo, reviewer Đạt. Status Not started. WBS 3.3.

- **AC1** Valid inputs and sufficient data produce a plan meeting the agreed calorie, preference, and budget constraints.
- **AC2** Missing target/profile data identifies what to complete. Invalid budgets or preferences are rejected.
- **AC3** If no combination satisfies every constraint, return no-match with guidance on adjusting the request.
- **AC4** Plans display foods, quantities/portions, total kcal, and price, with enough data to explain the selection.
- **AC5** Plans persist after refresh and are accessible only by their owner. Store inputs/rules and necessary food values to preserve history.

### US-M02 Record Meals and Update Activity

**As a Member, I want to mark meals complete so that I can record nutrition habits alongside workouts.** Owners Thắng + Đạt, collaborating with Bảo, reviewer Tuấn Anh. Status Not started. WBS 3.4.

- **AC1** Members complete only meals in their own plans, on permitted dates.
- **AC2** Retries and concurrent requests create one completion for the same meal.
- **AC3** Workouts and meals on one date contribute one day to the combined streak under the agreed rule.
- **AC4** Refresh displays accurate logs and streaks. Save failures do not create false completion states.
- **AC5** If undo is supported, activity is recalculated from remaining valid logs under S2-D03/S3-D02.

### US-C01 Basic Challenges

**As an Admin, I want to manage challenges. As a Member, I want to view my progress against a challenge goal.** Deferred from this submission under D-04. The criteria below are retained for future work.

- **AC1** Admins manage names, date intervals, and goals. Members access only permitted features.
- **AC2** Progress uses actual logs and does not count the same activity/date twice under the challenge rule.
- **AC3** Members see their own progress and the correct achieved/not-achieved result.

D-04 records the project lead’s decision to defer this story on 3 December.

## Rules and Decisions

| ID | Release rule | Verification owner |
| --- | --- | --- |
| S3-D01 | Use the current estimated TDEE as the daily target with no goal adjustment. Accept 90% through 110% inclusive and a total price at or below the daily VND budget. | Adopted for implementation, 3 December. Tá Anh and Thắng verify both boundaries. |
| S3-D02 | Generate breakfast, lunch and dinner using one catalog portion per slot and distinct foods. For the first release offer no preference or vegetarian using reviewed tags. Preserve earlier plans and their portion/price snapshots. No undo or backdating. | Release design, 3 December. Thắng and Đạt verify feasible, no-match and repeat cases. |
| S3-D03 | Use at least 60 individually reviewed foods as the team delivery target. Record portion, kcal, macronutrients, VND per portion, nutrition source, price context/date and reviewer. Archive used foods and preserve saved plan values. | Internal target set 3 December. Thắng and Tá Anh verify the subset and dietary tags. |
| S3-D04 | Demo and release checks run locally. Exercise the Member and Admin journeys, a feasible meal plan and a no-match result once implemented. Record the tested commit and observations. | D-06 confirmed 3 December. Hưng coordinates with Tá Anh. |

**Selection rule for implementation** — Filter valid foods by preferences and meal slots. Enumerate combinations using agreed portions. Retain combinations within budget and calorie constraints. Rank by smallest target deviation, then lower price, then stable IDs for explainability. Return no-match when no combination qualifies.

Software fixture example, using a target of 2,000 kcal, 10% tolerance, and a 100,000 VND budget. The accepted range is 1,800–2,200 kcal. A preference-compatible combination at 1,950 kcal and 90,000 VND qualifies. A 2,000 kcal combination costing 110,000 VND is rejected. This fixture verifies algorithm constraints.

Continue streak behavior under S2-D03. Changes to shared workout/meal rules require corresponding updates and tests in both modules.

## Design and Data

### Implemented food catalog

`GET /api/foods` returns active rows ordered by name and ID. It accepts `meal_slot`, `max_price_vnd`, `tag` and `limit` (default 100, maximum 200). `POST /api/foods` accepts the portion, nutrients, price, slot, tags and sources, returning 201 or 409 for a duplicate name. `DELETE /api/foods/{food_id}` sets `is_active=false`, returning 204 or 404 for a missing or inactive row. `foods.name` is unique. All three routes are public. US-AD03 AC1/AC3 require server-enforced Admin writes and an edit operation. [Routes and schemas](../../backend/main.py) · [Food model](../../backend/models.py) · [Migration](../../migrations/versions/64cae5288649_add_foods_table.py) · [Existing catalog tests](../../tests/test_foods.py)

### Proposed meal schema and API for review

The following tables, paths and response examples are design proposals. Thắng and Tuấn Anh own the schema and contracts under S3-02, with Đạt reviewing. Implement the target, preference, portion and archival rules in S3-D01 through S3-D03.

| Proposed table | Relationships, ownership and history |
| --- | --- |
| `meal_plans` | Each plan has a foreign key to `users.id`. Save the service date, calorie target, tolerance, budget, preferences and rule version when the plan is created. |
| `meal_plan_items` | Each item references one plan and one food. For the three-slot prototype, make (plan ID, slot) unique and store food name, quantity, portion, kcal and price snapshots. An archived food or later price change leaves a readable plan (US-AD03 AC5, US-M01 AC4/AC5). |
| `meal_logs` | Each log references a plan item and records completion time and activity date. One row per item makes completion retries idempotent. Resolve the owner through item → plan → user. Combine distinct meal and workout activity dates for that user under S2-D03 (US-M02 AC1–AC4). |

| Proposed operation | Request, response and failure cases |
| --- | --- |
| `POST /api/meal-plans` ([US-M01 AC1–AC4](#us-m01-obtain-and-view-meal-suggestions)) | Use the signed-in Member's server-side energy target plus the submitted daily budget and preference. On a match, persist the plan and items in one transaction and return 201 with plan ID, items, quantities, kcal and VND totals. Return 200 with a `no_match` result when valid inputs have no feasible combination. Return 422 with field guidance for invalid inputs or a missing target. |
| `GET /api/meal-plans/{plan_id}` ([US-M01 AC5](#us-m01-obtain-and-view-meal-suggestions)) | Return 200 with the saved inputs and item snapshots. Require the plan owner's session. A missing or inaccessible plan returns 404. |
| `POST /api/meal-plan-items/{item_id}/complete` ([US-M02 AC1–AC4](#us-m02-record-meals-and-update-activity)) | Resolve the owner, apply the agreed activity-date rule, commit one log and return the combined streak. Return 201 for the first completion, 200 for a repeat and 404 for an inaccessible item. Extend the existing `GET /api/streak` to use both log sources once shared authentication is integrated. All private operations require a valid session (401 otherwise). |

**Worked request for S3-01 (fictional fixture).** For a test Member with a 2,000 kcal target, send `{"budget_vnd":100000,"preference":"vegetarian"}`. The ±10% band includes both limits. This fixture contains three compatible portions. A proposed 201 response includes plan ID 17 and three items totaling 1,950 kcal and 90,000 VND (450/20,000 at breakfast, 750/40,000 at lunch and 750/30,000 at dinner). The Member opens plan 17 after refresh to see the same portions and prices. With the same catalog and a 50,000 VND budget, if 90,000 VND is the cheapest qualifying combination, return 200 with `{"status":"no_match","detail":"No combination meets this budget and calorie range. Try a higher budget."}` and write no plan or items. Both branches await implementation and review.

**Food template** — `id`, Vietnamese name, portion description/weight, kcal, protein/carbohydrate/fat on the same portion basis, VND per portion, meal slot, preference tags, nutrition source, price source/context/date, and reviewer. Label price estimates. Complete missing data or select an appropriately sourced replacement before seeding.

## Tasks and Assignments

| Task | Deliverable | Assigned owner / reviewer | Dependencies | Due | Status | Issue/PR |
| --- | --- | --- | --- | --- | --- | --- |
| S3-01 | Prototype, meal rules, and success/no-match fixtures | Thắng + Bảo / Tá Anh | D-02, S3-D01/S3-D02 | To be filled | Not started | Not created |
| S3-02 | Schema/migration, contracts, food administration, and sourced seed data | Thắng + Tuấn Anh / Đạt | S3-D03 | To be filled | Not started | Not created |
| S3-03 | Recommendation algorithm and saved-plan interface | Thắng + Bảo / Đạt | S3-01, S3-02 data | To be filled | Not started | Not created |
| S3-04 | Meal completion and combined workout/meal streak | Thắng + Đạt / Tuấn Anh | S3-03, Sprint 2 rules | To be filled | Not started | Not created |
| S3-05 | Challenges | Future backlog | D-04 | — | Deferred from this submission | — |
| S3-06 | Regression, authorization, and cross-module error checks | Hưng + whole team / Tuấn Anh | Integrated health/workout/meal flows | To be filled | Not started | Not created |
| S3-07 | Local setup, user guide, demo, and release-candidate freeze | Hưng + Tá Anh / Bảo | D-06, S3-D04, S3-06 | To be filled | Not started | Not created |
| S3-08 | Final UAT, defects, tag, and handover documents | Hưng coordinates / Tá Anh reviews | Release candidate | To be filled | Not started | Not created |

S3-08 covers final acceptance milestones WBS 4.1–4.2. Schedule these milestones using the actual submission date.

## Testing, Review, and Handover

[Food catalog tests](../../tests/test_foods.py) cover listing, creation, duplicate names, filtering, archiving and seed idempotency. Meal-generation, combined-streak and release acceptance remain open.

**Live handoff (pending implementation).** Thắng and Bảo take the two fixture branches through the browser for S3-03, with Đạt reviewing US-M01 AC1/AC3/AC5. Check saved portions and totals after refresh and confirm the no-match request leaves the plan count unchanged. For S3-04, Thắng and Đạt complete a meal twice and a workout once on the same activity date. Tuấn Anh reviews the single meal log, one active day and denial of another Member's completion (US-M02 AC1–AC4). Hưng records the environment, commit, expected and actual results during S3-06.

| Test area | Required cases | Acceptance evidence recorded in the original plan |
| --- | --- | --- |
| Data | Units/portions, sources, missing fields, negatives, duplicate import, historical price edits | None yet |
| Meal search | Feasible/no-match, invalid preference, missing target, exact budget, and both calorie boundaries | None yet |
| Completion | Success, retries/concurrency, other user, invalid dates, and transaction failures | None yet |
| Combined streak | Workout + meal on one date, meal only, workout only, missed dates, and midnight | None yet |
| Regression | Authentication/health/workout behavior, preserved migration data, and Member/Admin authorization | None yet |
| Release | Fresh local setup, persistence after restart, backup/restore, and UAT against criteria | None yet |

- [ ] Meet the [shared Definition of Done](../PROJECT_SPEC.md#definition-of-done) for the agreed scope.
- [ ] Demonstrate health → workout → meal on the demo computer and a no-match case.
- [ ] Review defects, leaving no critical/high defects open under the plan's acceptance criteria.
- [ ] Record the challenge decision, local setup, commit, and CI/test results.
- [ ] Freeze the release candidate and track subsequent changes through defects/issues.

### Final Acceptance and Submission

- [ ] The acceptance tester executes agreed scenarios and records actual results.
- [ ] Provide a README usable on another machine, user guide, ERD, architecture diagram, and API list matching the code.
- [ ] Provide story → task → commit/PR → test → acceptance-result traceability.
- [ ] Provide sprint reports, feedback, and actual retrospective actions.
- [ ] Record the final tag/commit, backup/restore steps, and disclosed limitations/defects.
- [ ] All six members explain their contributions, AI assistance, and verification performed.

## Work Log and AI Handover

Use the [shared prompt](../PROJECT_SPEC.md#shared-ai-prompt). No Sprint 3 work session has been confirmed yet.

| Log | Date / member | Task | Result | Commit/PR/test | Reviewer and conclusion |
| --- | --- | --- | --- | --- | --- |
| None yet | To be filled | To be filled | To be filled | To be filled | To be filled |

```text
Log: S3-LOG-[number]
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
| 0.1 | 19 November 2026 | Expand WBS 3.1–3.7 and final acceptance WBS 4.1–4.2 | Draft prepared with AI, awaiting team confirmation |
| 0.2 | 19 November 2026 | Translate into English and update navigation links | Awaiting team review |
| 0.3 | 20 November 2026 | Synchronize named owners and reviewers with the main specification roster | Names supplied by the user; task acknowledgements and reviews pending |
| 0.4 | 3 December 2026 | Document the merged food catalog and propose meal tables, API outcomes, fixtures and acceptance handoffs | Catalog checked against `5afbbf9`. Meal implementation and team review pending. |
