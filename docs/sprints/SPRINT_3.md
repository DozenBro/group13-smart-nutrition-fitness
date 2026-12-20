# Sprint 3 · Vietnamese meals and local release

**Goal** — A Member uses the [Sprint 1 estimate](SPRINT_1.md) to plan meals and records them alongside [Sprint 2 workouts](SPRINT_2.md). Admins maintain the catalog.

**Outcome** — The meal flow is implemented. WBS 3.1–3.7 includes the remaining catalog review. The team records final acceptance under WBS 4.1–4.2. Challenges are deferred.

[Tasks](#tasks-and-assignments) · [Acceptance criteria](#user-stories-and-acceptance-criteria) · [Planner rules](#rules-and-decisions) · [Demo](#demo-walkthrough) · [Test evidence](../testing/TRACEABILITY.md#sprint-3)

## Tasks and Assignments

| Task | Owner / reviewer | Delivery and review |
| --- | --- | --- |
| S3-01 · Rules and fixtures | Thắng + Bảo / Tá Anh | Implemented. See US-M01 and the walkthrough. |
| S3-02 · Food API, schema and seed | Thắng + Tuấn Anh / Đạt | Implemented. Record the human food review. |
| S3-03 · Selection and saved plans | Thắng + Bảo / Đạt | Implemented and tested. |
| S3-04 · Completion and combined streak | Thắng + Đạt / Tuấn Anh | Implemented and tested. |
| S3-05 · Challenges | Future backlog | Deferred. |
| S3-06 · Regression | Hưng + team / Tuấn Anh | Automated and browser checks passed locally. |
| S3-07 · Setup and demo | Hưng + Tá Anh / Bảo | [Setup and recovery instructions](../../README.md#local-backup-and-recovery) tested locally. |
| S3-08 · Final acceptance | Hưng + Tá Anh / team | Report, demo, test matrix and U01–U12 prepared. Team records actual results, feedback, reviewed SHA and tag. |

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
| S3-D02 | Choose three distinct eligible whole meals, one per slot, honoring the selected preference. Exclude food IDs in the previous demo day’s latest plan. For a replacement, require at least one dish to change and prefer the most changes. Break ties by TDEE distance, cost and slot IDs. The plan stores [rule version](../../apps/api/nutrition/planner.py) `rotate-kcal-price-id-v2`. |
| S3-D03 | Preserve the food values at creation. The internal review target is 60 foods with a named reviewer, servings, nutrient sources and dated price context. Imported dietary labels require manual checks. |
| S3-D04 | Run locally. Hưng and Tá Anh coordinate acceptance on the submission build. |

**Menu replacement.** Allow a new menu only before logging the first meal or after logging all three. The server rejects a partial replacement with 409. Replacing a finished menu while the workout is pending resets the active meal counter and meal goals. Preserve the original logs in history. If the last daily goal is met, advance immediately instead.

**Example for discussion.** With a target of 2,000 kcal and a 100,000 VND budget, 1,800 and 2,200 kcal are both valid. A 1,950 kcal combination costing 90,000 VND qualifies. A 2,000 kcal combination costing 110,000 VND exceeds the budget.

[Menu and log relationships](../design/README.md#data-model) · [API outcomes](../design/README.md#api-reference) · [Day advancement](../design/README.md#completion)

## Demo walkthrough

Use the [local setup](../../README.md#installation) and a **fictional** Member. Results below use the shipped catalog. Editing foods can change the winning plan.

1. In **Health profile** choose 25, Male and Moderately active. Save 70 kg and 175 cm in **Progress → Log measurement**. Expand **Calculation details** to check 2594.31 kcal/day.
2. In **Workouts**, generate a plan and complete Session 1. The first streak day still needs all three meals.
3. In **Meals** choose **Vegetarian**, enter **150000 VND** and select **Generate plan**. A fresh catalog returns three portions totaling **2,565 kcal and 135,000 VND**. Before recording a meal, try **1 VND** under **Preferences**. No match leaves the existing plan intact.
4. Mark breakfast complete. **Today** shows two meals left and **Preferences** is disabled. Finish lunch and dinner. The streak becomes one, the active calorie counter returns to zero and the app advances to a rest day.
5. Inspect **History**. Generate a menu for the new day. With Vegetarian, **150000 VND** now gives no match. Try **200000 VND** for **2,395 kcal and 153,000 VND**. Finish all meals to reach streak two and the next training day.
6. In a separate tab sign in as Admin. In **Admin console → Food catalog**, create, edit and archive a fictional example. Confirm a Member can browse but cannot make catalog changes. Avoid editing the common fixtures during the presentation.

## Testing and Review

Use U07–U10 for menu selection, completion and Admin access. Hưng coordinates U11–U12 with Tá Anh. Record tester, machine, commit, actual results and peer review in the [workbook](../overall/GROUP_13_PLAN.xlsx) and follow the [release checklist](../DEMO.md#release-checklist).

<details>
<summary>AI assistance and handover history</summary>

- **S3-LOG-001** — Reviewed the [catalog groundwork](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/6) and [screen](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15).
- **S3-LOG-002** — AI-assisted testing from `59d8c03` covered menu generation, retry, Admin editing, catalog pagination and mobile layouts. A separate database restore matched counts and checksums across 14 tables.
- **S3-LOG-003** — [PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20) integrated account demo days, the new folder structure and [candidate checks](../testing/TRACEABILITY.md#verification-record).

</details>
