# Sprint 3 · Vietnamese meals and local release

**Application a9d2a5f** · [PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20) · [Traceability](../testing/TRACEABILITY.md#sprint-3) · [Acceptance sheet](../GROUP_13_PLAN.xlsx)

The [candidate record](../PROJECT_STATUS.md#release-candidate) supersedes historical test totals below. Team members record independent checks on the exact submission build.

## Goal and Dependencies

A Member uses their [Sprint 1](SPRINT_1.md) estimate to plan one day of meals, then records a meal alongside a [Sprint 2](SPRINT_2.md) workout. Admins maintain the catalog. The [project specification](../PROJECT_SPEC.md#business-rules) defines the release rules. WBS 3.1–3.7 covers implementation and WBS 4.1–4.2 covers acceptance.

## Demo walkthrough

Use the [local setup](../../README.md#installation) and a **fictional** Member. Results below use the shipped catalog. Editing foods can change the winning plan.

1. In **Health profile** choose 25, Male and Moderately active. Save 70 kg and 175 cm in **Progress → Log measurement**. Expand **Calculation details** to check 2594.31 kcal/day.
2. In **Workouts**, generate a plan and complete Session 1. The first streak day still needs all three meals.
3. In **Meals** choose **Vegetarian**, enter **150000 VND** and select **Generate plan**. A fresh catalog returns three portions totaling **2,565 kcal and 135,000 VND**. Before recording a meal, try **1 VND** under **Preferences**. No match leaves the existing plan intact.
4. Mark breakfast complete. **Today** shows two meals left and **Preferences** is disabled. Finish lunch and dinner. The streak becomes one, the active calorie counter returns to zero and the app advances to a rest day.
5. Inspect **History**. Generate a menu for the new day. Increase the budget to **200000 VND** if the vegetarian options cannot meet the target without repeating dishes. Finish all meals to reach streak two and the next training day.
6. In a separate tab sign in as Admin. In **Admin console → Food catalog**, create, edit and archive a fictional example. Confirm a Member can browse but cannot make catalog changes. Avoid editing the common fixtures during the presentation.

## User Stories and Acceptance Criteria

### US-AD03 Manage Vietnamese Foods

As an Admin, I want to maintain comparable portions, nutrients and prices so the planner can select eligible dishes.

| Criteria | Implementation and evidence |
| --- | --- |
| AC1, AC3 · Verified | Admin-only create, edit and archive. A Member gets 403 and a signed-out caller gets 401. Validate units, numeric limits, required sources and exact tags. [Food API tests](../../apps/api/tests/test_foods.py) |
| AC2, AC4 · Data review required | The [data guide](../data_sources_and_collection_guide.md) documents 755 source rows and 12 derived portions. Repeating import added zero rows. Automated validation checks field structure. Thắng and Tá Anh record individual review for at least 60 foods. |
| AC5 · Verified | Updating a price, renaming a dish and archiving it leave the saved plan intact. [History test](../../apps/api/tests/test_meals.py) |

### US-M01 Obtain and View Meal Suggestions

As a Member, I want three distinct meals for my energy target, preference and budget.

| Criteria | Implementation and evidence |
| --- | --- |
| AC1, AC4 · Verified | [Selection](../../apps/api/nutrition/planner.py) checks both inclusive energy limits, exact budget, slot, eligibility and preference. [Planner](../../apps/web/src/features/nutrition/MealsView.jsx) shows servings, totals, cost and the saved target. |
| AC2, AC3 · Verified | Prompt for missing measurements or profile fields. Reject invalid inputs. A valid request without a solution returns `no_match` and creates no records. |
| AC5 · Verified | The owner can view saved plans after refresh. Another user, including an Admin, cannot read them. [Plan tests](../../apps/api/tests/test_meals.py) |

### US-M02 Record Meals and Update Activity

As a Member, I want completed meals and workouts to count toward the same activity streak.

| Criteria | Implementation and evidence |
| --- | --- |
| AC1, AC2 · Verified | Check ownership and today's latest plan. Serialize changes for the account. Concurrent requests returned 201 and 200 with one log. |
| AC3, AC4 · Verified | [Daily goals](../../apps/api/routine.py) advance training days after one workout and three meals, and rest days after three meals. Tests cover both completion orders, concurrent retries, account isolation, missed dates and failed writes. |
| AC5 · Excluded by D-05 | Logs are append-only. No undo or backdating. |

### US-C01 Basic Challenges

Deferred under [D-04](../PROJECT_SPEC.md#decision-register). Challenge administration, goals and progress tracking remain outside the submission.

## Rules and Decisions

| ID | Rule |
| --- | --- |
| S3-D01 | Use the latest estimated TDEE without adjustment. Accept 90% to 110% inclusive and a total cost at or below the daily budget. Compare decimal values before display rounding. |
| S3-D02 | Choose three distinct eligible whole meals, one per slot, honoring the selected preference. Exclude food IDs in the previous demo day’s latest plan. For a replacement, require at least one dish to change and prefer the most changes. Break ties by TDEE distance, cost and slot IDs. Store `rotate-kcal-price-id-v2`. |
| S3-D03 | Preserve the food values at creation. The internal review target is 60 foods with a named reviewer, servings, nutrient sources and dated price context. Imported dietary labels require manual checks. |
| S3-D04 | Run locally. Hưng and Tá Anh coordinate acceptance on the submission build. |

**Menu replacement.** Allow a new menu only before logging the first meal or after logging all three. The server rejects a partial replacement with 409. Replacing a finished menu while the workout is pending resets the active meal counter and meal goals. Preserve the original logs in history. If the last daily goal is met, advance immediately instead.

**Demo time.** The [account migration](../../apps/api/migrations/versions/a70c21b6e439_account_routine.py) adds the routine start, most recent completed day and streak to each user. For existing data, infer Day 1 from the first menu or logged workout. Reconstruct credit from complete three-meal menus and required workouts, counting only the latest plan per date. Completion timestamps remain real. The demo date can move ahead of the server’s Vietnam date. Authentication and measurements keep using real time.

**Example for discussion.** With a target of 2,000 kcal and a 100,000 VND budget, 1,800 and 2,200 kcal are both valid. A 1,950 kcal combination costing 90,000 VND qualifies. A 2,000 kcal combination costing 110,000 VND exceeds the budget.

## Design and Data

```mermaid
erDiagram
    users ||--o{ meal_plans : owns
    meal_plans ||--|{ meal_plan_items : includes
    foods ||--o{ meal_plan_items : supplies
    meal_plan_items ||--o| meal_logs : records
    users ||--o{ workout_logs : records
```

The [migration](../../apps/api/migrations/versions/f6a7b8c9d0e1_add_daily_meal_plans_and_activity.py) follows `e5f6a7b8c9d0`. A plan saves date, target, tolerance, preference, budget and rule version. Items copy the serving, quantity, price, nutrition, sources and image URL. Unique plan/slot and plan/food pairs prevent repeats. Each item ID is the primary key of its log. [Models](../../apps/api/core/models.py)

| API | Result |
| --- | --- |
| `GET /api/foods` | Active catalog ordered by name and ID. Filters include search, slot, exact tag, maximum price and whole-meal eligibility. Use offset and limit (100 by default, 200 maximum). |
| `POST /api/foods`, `PUT /api/foods/{id}`, `DELETE /api/foods/{id}` | [Admin writes](../../apps/api/nutrition/foods.py) return 201, 200 and 204. Duplicate names return 409. Archive preserves historical references. |
| `POST /api/meal-plans` | Send `{"budget_vnd":150000,"preference":"vegetarian"}`. The server supplies the target. Return 201 on success, 200 for no match, 409 during a partial plan or 422 for invalid or missing inputs. |
| `GET /api/meal-plans`, `GET /api/meal-plans/{id}` | [Owner history](../../apps/api/nutrition/meals.py) returns ten newest plans, then older plans using `before_id`. Missing or inaccessible plans return 404. |
| `POST /api/meal-plan-items/{id}/complete` | First save 201, repeat 200, missing or inaccessible 404, stale unsaved item 409. |
| `GET /api/streak` | Return the demo date `as_of`, `real_date`, `routine_day`, `day_type`, `workout_completed`, `meals_completed` and `current_streak`. Check `day_advanced` on the completion response and refresh both status and plan. |

## Tasks and Assignments

| Task | Owner / reviewer | Delivery through `a9d2a5f` |
| --- | --- | --- |
| S3-01 · Rules and fixtures | Thắng + Bảo / Tá Anh | Implemented. See US-M01 and the walkthrough. |
| S3-02 · Food API, schema and seed | Thắng + Tuấn Anh / Đạt | Implemented. Record the human food review. |
| S3-03 · Selection and saved plans | Thắng + Bảo / Đạt | Implemented and tested. |
| S3-04 · Completion and combined streak | Thắng + Đạt / Tuấn Anh | Implemented and tested. |
| S3-05 · Challenges | Future backlog | Deferred. |
| S3-06 · Regression | Hưng + team / Tuấn Anh | Automated and browser checks passed locally. |
| S3-07 · Setup and demo | Hưng + Tá Anh / Bảo | [Setup and recovery instructions](../../README.md#local-backup-and-recovery) tested locally. |
| S3-08 · Final acceptance | Hưng + Tá Anh / team | Report, demo, test matrix and U01–U12 prepared. Team records actual results, feedback, reviewed SHA and tag. |

## Testing, Review, and Handover

**S3-LOG-003 · 19 December 2026.** The review build uses account-specific demo days and the new app folders. [PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20) contains the branch. AI-assisted verification recorded 175 pytest cases, 5 Node cases, 9 Edge scenarios and the [source comparison](../data_sources_and_collection_guide.md#source-comparison). The [review schedule](../DEMO.md#six-review-assignments) assigns checks to all six roles. Add actual results to the workbook and PR.

**S3-LOG-002 · AI-assisted local verification.** Starting from `59d8c03`, the implementation was tested on Windows, PostgreSQL 18 and headless Edge. The full backend suite passed **173 tests** with one Starlette/httpx deprecation warning. The production React build passed. Browser checks covered the walkthrough, save failure and retry, Admin editing, catalog pagination and widths of 320 and 390 px with external images blocked. Online photo availability was not checked.

A temporary PostgreSQL installation passed upgrade, downgrade and re-upgrade with prior records intact. A fresh installation loaded 767 foods and 150 exercises. After a database restart and restore into a separate database, counts and content checksums matched across all 14 application tables. A fresh login recovered the earlier meal completion.

### Final Acceptance and Submission

- Thắng and Tá Anh record the food sample and dietary review. Confirm the 12 bundled portions represent useful single servings.
- Bảo, Đạt and Tuấn Anh review Member and Admin behavior, the selection rules, ownership and repeat completion.
- Hưng repeats the walkthrough on the final build. Record tester, build, environment, actual result, defects, feedback and changes. The earlier second-machine report covered Sprint 1 only.
- Tá Anh records the accepted commit and release tag after team review. Each member identifies their own contribution and AI assistance.

## Work Log and AI Handover

S3-LOG-001 covered the earlier [catalog groundwork](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/6) and [screen](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15). S3-LOG-002 covers code, regression tests and documentation for the meal flow. See the [shared workflow](../PROJECT_SPEC.md#member-and-ai-workflow) for subsequent entries.

<details>
<summary>Earlier revisions</summary>

## Revision History

| Version | Date | Change | Confirmation |
| --- | --- | --- | --- |
| 0.1 | 19 November 2026 | Expand WBS 3.1–3.7 and final acceptance WBS 4.1–4.2 | Draft prepared with AI, awaiting team confirmation |
| 0.2 | 19 November 2026 | Translate into English and update navigation links | Awaiting team review |
| 0.3 | 20 November 2026 | Synchronize named owners and reviewers with the main specification roster | Names supplied by the user; task acknowledgements and reviews pending |
| 0.4 | 22 November 2026 | Reconcile merged Sprint 3 groundwork, evidence, remaining UI/auth/data scope and open defects | Documentation audit; no story acceptance inferred |
| 0.5 | 22 November 2026 | Record dietary-tag contradictions, the listing limit, and a fresh seed count | Data correction and team review pending |
| 0.6 | 26 November 2026 | Update individual criteria against main 1661aab and recorded evidence. | Team acceptance pending |
| 0.7 | 3 December 2026 | Document the merged food catalog and propose meal tables, API outcomes, fixtures and acceptance handoffs | Catalog checked against `5afbbf9`. Meal implementation and team review pending. |

</details>
