# Verification and acceptance

[Recorded results](#verification-record) · [Known limitations](#known-limitations) · [Manual checks](#member-walkthrough) · [Calculations](#calculation-examples) · [Sprint 1](#sprint-1) · [Sprint 2](#sprint-2) · [Sprint 3](#sprint-3)

## Verification record

### Submission review

The project lead confirmed on 21 December 2026 that Hưng passed the application checks, the second-machine run and both catalog reviews on 20 December. The lead approved the local submission. The [acceptance workbook](overall/GROUP_13_PLAN.xlsx) records U01–U12. This is a team-reported result for the release following [PR #22](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/22). The second-machine result covers the functional checks. Its exact revision and environment were not supplied.

| Evidence | Result |
| --- | --- |
| Regression on 21 December | On the application from `deae0dd` with tests at `2771634`, 179 Python tests and six Node tests passed. The Vite build succeeded. Alembic found no schema drift. The Starlette test client emitted one deprecation warning. |
| T111 · Sessions | The [seven-day boundary](../apps/api/tests/test_auth.py#L141) allowed a request one microsecond before expiry (200) and rejected requests at expiry and one microsecond later (401). Account isolation and lock tests passed. |
| T112–T113 · Health | Independent decimal calculation reproduced both [examples](#calculation-examples). Edge rejected a duplicate email (409) and zero height (422). Three valid readings remained on mobile. The [offline walkthrough](demo/walkthrough.html) loaded all 15 screens. |
| T208–T209 · Exercise | The [shipped catalog test](../apps/api/tests/test_workout_api.py#L403) checked all three goals without a profile, including sessions, approved exercises, sets, reps, seconds and rest. All 150 records contain instruction, goal, source and media fields. |
| T308–T309 · Meals and integration | All 60 curated foods include serving and source fields. All 39 bundle totals matched their components for energy, protein, carbohydrate, fat and cost. Edge completed a training day and a rest day, then verified a streak of two, zero logged calories, account locking and preserved menus. |

Catalog approval was reported for each catalog as a whole. The workbook separates that decision from row-level checks. The [40 individual exercise reviews](../specs/002-workout/spec.md#success-criteria) requested by SC-203 cannot be counted from this summary. No individual playback log or independent price survey was supplied. The automated Edge run blocked external media.

<details>
<summary>Earlier builds and regression evidence</summary>

**Meals regression · [9b7f9c0](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/9b7f9c0615c63154344d5ad64e5c2eb165b1408a)**. All 177 Python and six Node tests passed. Vite built successfully and Alembic reported no drift. In Edge, the [meals-first check](demo/DEMO.md#meals-before-training) preserved three logged meals through a reload. The [API check](../apps/api/tests/test_meals.py#L312) rejects replacement attempts until the account day changes.

**20 December 2026 · [4c39bdc](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/4c39bdc7283f019fc43097affc9d7a7fa8921a8e)**. All 177 Python cases and 6 Node tests passed, including [two high-energy targets](../apps/api/tests/test_meals.py#L77) on consecutive days and [workout selection](../apps/web/tests/daily-summary.test.js). The Vite build passed. Alembic detected no drift. One Starlette deprecation warning remains.

An isolated upgrade added 27 rows to 767 existing records and zero on a second import. A fresh Edge session completed the U07–U09 flow using the expanded catalog. Returning to a second Workouts tab on day 3 selected Session 2 and showed Mark complete. Locking and unlocking the account revoked both sessions and preserved both menus. External media were blocked. See the submission review above for the team decision.

**19 December 2026** · [PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20) · [Application a9d2a5f](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/a9d2a5fb3674918edb9d4fa6856d43b81b8cac62)

| Check | Evidence and boundary |
| --- | --- |
| Build and CI | [Push run 87](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/50494849605) and [PR run 88](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/50494913319) passed for the application snapshot. Check CI for the submission commit separately. |
| Local verification | An archive of the tracked application used the existing Python environment, an offline npm install and temporary PostgreSQL. All 175 pytest cases, 5 Node tests and the Vite build passed. Alembic detected no schema drift. One Starlette deprecation warning remains. |
| Interface | Nine headless Edge scenarios passed, including invalid entries, network failures, mobile layouts, both daily completion orders and account controls. [Captured states](demo/walkthrough.html) use fictional data with external media blocked. The browser harness ran outside CI. |
| Review | [Technical review and follow-up](demo/DEMO.md#sprint-feedback-and-improvements) and [catalog comparison](DATA_SOURCES.md#source-comparison). Human judgments remain separate. |
| Team acceptance | [Workbook](overall/GROUP_13_PLAN.xlsx) contains twelve user checks, a proposed review schedule and data review rows. Register the tester, exact commit and result. The earlier check on Thắng’s machine covered Sprint 1 only. |

**Spec Kit adoption · 20 December 2026.** The initial application tree matched merge `0aaab92`. On documentation commit `480764f`, `manage.py test` passed 175 cases with the same warning, `npm.cmd --prefix apps/web test` passed five cases and the Vite build succeeded. No browser or human acceptance results were added by this rerun.

**Earlier evidence.** On 3 December the lead reported that Thắng’s machine passed setup and Sprint 1 Member/Admin flows. The exact build and individual steps were unrecorded. Hưng subsequently completed U11. The earlier `cf6bfa0` restart check recovered both measurements and the profile after restarting PostgreSQL and the API.

**Additional local checks.** A temporary PostgreSQL run completed nine consecutive vegetarian demo days at 1,881 kcal and 150,000 VND. Calories reset each day and no dish repeated from the preceding menu. A downgrade to `f6a7b8c9d0e1` and upgrade restored the streak from logs.

</details>

## Known limitations

| Area | Scope and limitations |
| --- | --- |
| Personal data | Tests use fictional accounts and an isolated database. The review covers the local build only. |
| Exercise catalog | The [Admin list](../apps/api/workouts/routes.py) returns at most 200 exercises with no offset. The 150 examples fit. External media availability depends on the provider and browser. |
| Meals | A fixed serving per slot can leave no match even with a higher budget. Without a menu the day cannot be completed. The 60 meal portions include 24 vegetarian options. Prices are local estimates. |
| Evidence | The walkthrough captures the implemented UI. The original UI prototype is unlinked. Automated results do not establish a peer review, a live media check or U12 approval. |

<details>
<summary>Resolved findings BUG-01 to BUG-19</summary>

| IDs | Current behavior |
| --- | --- |
| BUG-01, 12 | PR #19 uses the signed-in account for Workout and filters goals before limiting results. |
| BUG-02, 09, 10, 15–17 | Tabs use separate storage. Responses from a previous session cannot replace the current account. The UI distinguishes failed reads from empty data and warns when logout cannot be confirmed. |
| BUG-03 | The [shared pytest guard](../apps/api/tests/conftest.py) checks the engine and both database settings before cleanup. Use `manage.py test`. |
| BUG-04, 06–08, 19 | Login rechecks the locked account row before starting a session. New passwords use `bcrypt_sha256`. Validation rejects NUL and omits rejected values. A placeholder hash fails login cleanly. Existing bcrypt hashes retain their 72-byte limit. |
| BUG-05 | An invalid energy result keeps the BMI and returns `tdee: null` with status 200. |
| BUG-11, 13 | The migration restores measurement ownership and the history index. Workout plans and logs reference users. An import targeting an archived category returns 422. |
| BUG-14, 18 | Oversized prices return 422. The importer stopped inferring dietary labels from USDA categories. Ambiguous tofu lost its dietary labels. |

The [original reports at 0197b98](https://github.com/DozenBro/group13-smart-nutrition-fitness/blob/0197b98e0badc60364159491adc53815380c391c/docs/PROJECT_STATUS.md) describe the affected versions. See [sprint improvements](demo/DEMO.md#sprint-feedback-and-improvements) for the later calendar and UI changes.

</details>

## Member walkthrough

Start with a fresh fictional Member and the [local Admin fixture](demo/DEMO.md#demo-accounts-and-data).

| Run | Readings at 175 cm | Expected history |
| --- | --- | --- |
| Rehearsal below | 69 → 70 kg | Two records |
| Formal U01–U04 in the [Acceptance sheet](overall/GROUP_13_PLAN.xlsx) | 70 → 69 → 70 kg | Three records. U01 also checks a duplicate email. |

For a repeat run, record the build and observations in the workbook. For any failure, include steps, actual outcome, issue and rerun result.

| Step | What to do in the browser | What you should see |
| --- | --- | --- |
| 1 · Create an account | Open the app, select **Register**, enter a fresh fictional email and a fictional password such as `CourseDemo25!`, and press **Register** under the form. Then use **Log in** with the same details. | The login form reports that the account was created. After login, **Today** shows the setup prompt. Your email appears in the sidebar or mobile account menu. |
| 2 · Get a BMI before adding a profile | Select **Log measurement**, enter **69 kg** and **175 cm**, then **Save measurement**. Open **Progress**. | The table contains one record with BMI **22.53**. **Estimated TDEE** links to the missing profile. |
| 3 · Complete the profile | Open **Health profile** from the account menu. Enter **25** years, **Male** and **Moderately active (3–5 days/week)**. Select **Save changes**, then reopen **Health profile**. | All three values persist and **Save changes** is disabled until you edit a field. |
| 4 · Compare two measurements | Return to **Progress** and select **Log measurement**. Enter **70 kg** and **175 cm**, then save. Switch the chart between **Weight (kg)** and **BMI**. | Latest BMI is **22.86**. TDEE shows **2,594 kcal/day** and **Calculation details** shows **2594.31 kcal/day**. The newest table row is 70 kg. The weight chart goes **69 → 70** and the BMI chart **22.53 → 22.86** from left to right. |
| 5 · Check validation and refresh | Reload the page, open **Progress** and choose **Log measurement**. Try saving **70 kg** with height **0 cm**. | Reload restores both rows and the estimate. The invalid height produces an error. The table still has two rows. |
| 6 · Check persistence after restart | Stop the server with `Ctrl+C`. From the repo root run `.\.venv\Scripts\python.exe manage.py stop-db`, then `.\START.cmd`. Open the app and sign back into the same account if prompted. | Both measurements, the saved profile, BMI **22.86** and TDEE **2594.31 kcal/day** are still present. |

**Admin check (U04).** Open a second tab directly from the address bar. Sign in as Admin, find this fictional account in **Admin console → User accounts** and lock it. Refresh the Member tab and verify that the session is invalid and login blocked. Unlock the account. A fresh login should recover both records.

**Integrated checks.** For U05, edit a test exercise as Admin and verify an existing plan retains the original instructions. Continue with [U06–U09](../specs/acceptance-criteria/README.md#daily-goals). For U10, add, edit and archive a fictional food. Use a separate Member tab to check that catalog changes are denied and saved prices remain unchanged. Repeat on a second machine after restart for U11, then use the [release checklist](demo/DEMO.md#release-checklist) for U12.

## Calculation examples

Compare [D-02 calculation rules](../specs/001-accounts-health/spec.md#calculation-rules) with the [implementation](../apps/api/health/calculations.py) using the following inputs.

| Case | Input | Expected result |
| --- | --- | --- |
| H-01 | 70 kg, 175 cm, 25, male, moderately active | BMI 22.86. TDEE = 1673.75 × 1.55 → 2594.31 kcal/day. |
| H-02 | 60 kg, 165 cm, 30, female, lightly active | BMI 22.04. TDEE = 1320.25 × 1.375 → 1815.34 kcal/day. |
| Software boundary | 0.01 kg, 50 cm, 78, female, sedentary | BMI 0.04. TDEE unavailable. The measurement stays in history after refresh. |

For a database-free check, run `.\.venv\Scripts\python.exe -m pytest --noconftest -q apps/api/tests/test_health.py` from the repository root. The independent decimal calculation agreed with both values on 21 December.

## Reading the matrix

Open a UC to see the business need and alternative flow. Open a story ID to read its criteria. The matrix links the **15 in-scope stories** to representative tests for application `deae0dd` with tests at `2771634`. The Acceptance sheet in [the workbook](overall/GROUP_13_PLAN.xlsx) records the team results. A passing automated check does not sign off a story. See [manual checks](#member-walkthrough) for U11 and U12.

The test links open the corresponding functions on GitHub at the recorded source lines. When moving tests, update the links with the code. Run the full suite from the repository root with `.\.venv\Scripts\python.exe manage.py test`. To isolate a case on Windows, set `$env:PYTEST_ADDOPTS = '-k test_two_tabs_finish_last_rest_day_meal_once'`, run the same command, then remove that temporary filter with `Remove-Item Env:PYTEST_ADDOPTS`. Use only the isolated test database.

## Sprint 1

[Story criteria](../specs/001-accounts-health/spec.md#user-scenarios) · [Worked examples](#calculation-examples)

| Use case and criteria | Behavior and implementation | Test or screen | Human check |
| --- | --- | --- | --- |
| [UC-001](../specs/use-cases/README.md#uc-001) · [US-A01](../specs/001-accounts-health/spec.md#us-a01) AC1–2 | [Register a unique Member](../apps/api/accounts/auth.py) | [Create](../apps/api/tests/test_auth.py#L19) · [Normalize](../apps/api/tests/test_auth.py#L36) · [Duplicate](../apps/api/tests/test_auth.py#L30) | U01 |
| [UC-001](../specs/use-cases/README.md#uc-001) · [US-A01](../specs/001-accounts-health/spec.md#us-a01) AC3–4 | [Hash credentials](../apps/api/accounts/passwords.py) and deny role assignment | [Hide secrets](../apps/api/tests/test_auth.py#L57) · [Deny Admin role](../apps/api/tests/test_auth.py#L42) | U01 and inspect hash storage |
| [UC-001](../specs/use-cases/README.md#uc-001) · [US-A02](../specs/001-accounts-health/spec.md#us-a02) AC1–3 | [Login, restore and revoke a tab session](../apps/web/src/main.jsx) | [Token](../apps/api/tests/test_auth.py#L88) · [Bad password](../apps/api/tests/test_auth.py#L97) · [Revoke one](../apps/api/tests/test_auth.py#L132) · [Expiry boundary](../apps/api/tests/test_auth.py#L141) | U01, U04. Check interrupted logout. |
| [UC-001](../specs/use-cases/README.md#uc-001) · [US-A02](../specs/001-accounts-health/spec.md#us-a02) AC4–5 | [Enforce roles](../apps/api/core/dependencies.py) | [Signed out](../apps/api/tests/test_admin.py#L16) · [Member denied](../apps/api/tests/test_admin.py#L20) | U04, U10 |
| [UC-002](../specs/use-cases/README.md#uc-002) · [US-H01](../specs/001-accounts-health/spec.md#us-h01) AC1–4 | [Validate profile changes for the account](../apps/api/accounts/profiles.py) | [Save](../apps/api/tests/test_profiles.py#L27) · [Invalid edit](../apps/api/tests/test_profiles.py#L60) · [Isolation](../apps/api/tests/test_profiles.py#L69) | U02. Refresh after invalid edits |
| [UC-002](../specs/use-cases/README.md#uc-002) · [US-H02](../specs/001-accounts-health/spec.md#us-h02) AC1–4 | [Store measurements by owner and time](../apps/api/health/measurements.py) | [Save](../apps/api/tests/test_measurements.py#L48) · [Reject](../apps/api/tests/test_measurements.py#L73), [Owner](../apps/api/tests/test_permissions.py#L42) | U02, U03, U11 |
| [UC-002](../specs/use-cases/README.md#uc-002) · [US-H02](../specs/001-accounts-health/spec.md#us-h02) AC5 | [Retain history if the estimate fails](../apps/web/src/features/health/MeasurementsView.jsx) | [Preserve BMI](../apps/api/tests/test_permissions.py#L122) and Edge retry | U03. Repeat failed save and count rows |
| [UC-002](../specs/use-cases/README.md#uc-002) · [US-H03](../specs/001-accounts-health/spec.md#us-h03) AC1–4 | [Compute and round BMI](../apps/api/health/calculations.py) | [Known BMI](../apps/api/tests/test_measurements.py#L44), [Progress](demo/screens/progress.png) | U02. See the [calculation check](#calculation-examples) |
| [UC-002](../specs/use-cases/README.md#uc-002) · [US-H04](../specs/001-accounts-health/spec.md#us-h04) AC1–4 | [Estimate TDEE or explain missing inputs](../apps/api/health/estimates.py) | [Activity factors](../apps/api/tests/test_health.py#L26) · [Second example](../apps/api/tests/test_health.py#L33), [Missing fields](../apps/api/tests/test_permissions.py#L59) | U02 and independent review of H-01 and H-02 |
| [UC-002](../specs/use-cases/README.md#uc-002) · [US-H05](../specs/001-accounts-health/spec.md#us-h05) AC1–4 | [Display history in time order](../apps/web/src/features/health/HistoryChart.jsx) | [Order and limit](../apps/api/tests/test_measurements.py#L81), [mobile](demo/screens/mobile.png), Edge retry | U03, U11. Compare account tabs |
| [UC-003](../specs/use-cases/README.md#uc-003) · [US-AD01](../specs/001-accounts-health/spec.md#us-ad01) AC1–2, AC5 | [Admin listing and access](../apps/api/accounts/admin.py) | [Admin allowed](../apps/api/tests/test_admin.py#L25) · [Member denied](../apps/api/tests/test_admin.py#L20) | U04. Check response omits credential fields |
| [UC-003](../specs/use-cases/README.md#uc-003) · [US-AD01](../specs/001-accounts-health/spec.md#us-ad01) AC3–4 | [Lock, revoke and unlock](../apps/api/accounts/admin.py) | [Concurrent lock](../apps/api/tests/test_admin.py#L76) · [Unlock](../apps/api/tests/test_admin.py#L106) | U04 |

## Sprint 2

[Story criteria](../specs/002-workout/spec.md#user-scenarios) · [Seven-day view](demo/screens/demo-week.png)

| Use case and criteria | Behavior and implementation | Test or screen | Human check |
| --- | --- | --- | --- |
| [UC-004](../specs/use-cases/README.md#uc-004) · [US-AD02](../specs/002-workout/spec.md#us-ad02) AC1–3 | [Manage categories and exercises](../apps/api/workouts/routes.py) | [Edit catalog](../apps/api/tests/test_workout_api.py#L120) · [Validate](../apps/api/tests/test_workout_api.py#L139) · [Access](../apps/api/tests/test_workout_api.py#L113) · [Preserve plan](../apps/api/tests/test_workout_api.py#L253) | U05 |
| [UC-004](../specs/use-cases/README.md#uc-004) · [US-AD02](../specs/002-workout/spec.md#us-ad02) AC4 | [Import the catalog](../manage.py) | [Repeat import](../apps/api/tests/test_workout_api.py#L152) checks import only | Exercise checks. See the [scope of the review](#submission-review) |
| [UC-005](../specs/use-cases/README.md#uc-005) · [US-W01](../specs/002-workout/spec.md#us-w01) AC1–3 | [Choose a goal template and reject shortages](../apps/api/workouts/planner.py) | [Templates](../apps/api/tests/test_workout_logic.py#L18) · [Units](../apps/api/tests/test_workout_logic.py#L30), [Shortage](../apps/api/tests/test_workout_api.py#L224) | U05 |
| [UC-005](../specs/use-cases/README.md#uc-005) · [US-W01](../specs/002-workout/spec.md#us-w01) AC4–5 | [Read a saved plan](../apps/api/workouts/routes.py) | [Owner](../apps/api/tests/test_workout_api.py#L238) · [Saved rule](../apps/api/tests/test_workout_api.py#L269) | U05, U11 |
| [UC-005](../specs/use-cases/README.md#uc-005) · [US-W04](../specs/002-workout/spec.md#us-w04) AC1–3 | [Complete one owned session](../apps/api/workouts/routes.py) | [Save](../apps/api/tests/test_workout_api.py#L298) · [Retry](../apps/api/tests/test_workout_api.py#L309) · [Owner](../apps/api/tests/test_workout_api.py#L318) | U06. Repeat the same session in two tabs |
| [UC-005](../specs/use-cases/README.md#uc-005) · [US-W04](../specs/002-workout/spec.md#us-w04) AC4–5 | [Roll back failed writes and date the log](../apps/api/workouts/routes.py) | [Rollback](../apps/api/tests/test_workout_api.py#L334) · [Day eight](../apps/api/tests/test_workout_api.py#L377) | U06 |
| [UC-008](../specs/use-cases/README.md#uc-008) · [US-S01](../specs/003-meals-daily-goals/spec.md#us-s01) AC1–3 | [Advance one day when the goals are met](../apps/api/routine.py) | [Alternate days](../apps/api/tests/test_meals.py#L221) · [Two tabs](../apps/api/tests/test_meals.py#L286) | U06, U08, U09 |
| [UC-008](../specs/use-cases/README.md#uc-008) · [US-S01](../specs/003-meals-daily-goals/spec.md#us-s01) AC4–5 | [Retain progress across logins and handle gaps](../apps/api/routine.py) | [Vietnam time](../apps/api/tests/test_routine.py#L31) · [Missed day](../apps/api/tests/test_routine.py#L25), [Goal change](../apps/api/tests/test_workout_api.py#L354) | U09, U11 |

## Sprint 3

[Story criteria](../specs/003-meals-daily-goals/spec.md#user-scenarios) · [No matching menu](demo/screens/no-match.png)

| Use case and criteria | Behavior and implementation | Test or screen | Human check |
| --- | --- | --- | --- |
| [UC-006](../specs/use-cases/README.md#uc-006) · [US-AD03](../specs/003-meals-daily-goals/spec.md#us-ad03) AC1, AC3, AC5 | [Manage foods without rewriting history](../apps/api/nutrition/foods.py) | [Access and archive](../apps/api/tests/test_foods.py#L110), [History](../apps/api/tests/test_meals.py#L134) | U10 |
| [UC-006](../specs/use-cases/README.md#uc-006) · [US-AD03](../specs/003-meals-daily-goals/spec.md#us-ad03) AC2, AC4 | [Import and validate portions](../apps/api/nutrition/seed_foods.py) | [Metadata](../apps/api/tests/test_meals.py#L61) checks structure only | Food checks. 60 food records and 39 combined portions |
| [UC-007](../specs/use-cases/README.md#uc-007) · [US-M01](../specs/003-meals-daily-goals/spec.md#us-m01) AC1–4 | [Match slots, energy and budget](../apps/api/nutrition/planner.py) | [Limits](../apps/api/tests/test_meals.py#L32) · [Prerequisites](../apps/api/tests/test_meals.py#L122) · [Eligible dishes](../apps/api/tests/test_meals.py#L50) · [Previous day](../apps/api/tests/test_meals.py#L202) | U07, U09 |
| [UC-007](../specs/use-cases/README.md#uc-007) · [US-M01](../specs/003-meals-daily-goals/spec.md#us-m01) AC5 | [Restrict plan history to the owner](../apps/api/nutrition/meals.py) | [Owner](../apps/api/tests/test_meals.py#L134) | U10, U11 |
| [UC-008](../specs/use-cases/README.md#uc-008) · [US-M02](../specs/003-meals-daily-goals/spec.md#us-m02) AC1–2 | [Reject stale plans and duplicate credit](../apps/api/nutrition/meals.py) | [Replacement](../apps/api/tests/test_meals.py#L183) · [Retries](../apps/api/tests/test_meals.py#L164) | U08 |
| [UC-008](../specs/use-cases/README.md#uc-008) · [US-M02](../specs/003-meals-daily-goals/spec.md#us-m02) AC3–4 | [Update daily progress and current calories](../apps/web/src/shared/routine.js) | [Rollback](../apps/api/tests/test_meals.py#L273) · [Two tabs](../apps/api/tests/test_meals.py#L286), [Node cases](../apps/web/tests/daily-summary.test.js) | U08, U09 |

[US-M02](../specs/003-meals-daily-goals/spec.md#us-m02) AC5 excludes undo and backdating under D-05. US-C01 is deferred under D-04. Neither is counted as a passing feature. The [team review record](overall/GROUP_13_PLAN.xlsx) separates technical evidence from individual acceptance.
