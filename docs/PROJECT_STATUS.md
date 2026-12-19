# Implementation Status and Open Defects

## Release candidate

**19 December 2026** · [PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20) · [Application a9d2a5f](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/a9d2a5fb3674918edb9d4fa6856d43b81b8cac62)

| Check | Evidence and boundary |
| --- | --- |
| Build and CI | [Push run 87](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/50494849605) and [PR run 88](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/50494913319) passed for the application snapshot. Check the current PR head separately. |
| Local verification | An archive of the tracked application used the existing Python environment, an offline npm install and temporary PostgreSQL. All 175 pytest cases, 5 Node tests and the Vite build passed. Alembic detected no schema drift. One Starlette deprecation warning remains. |
| Interface | Nine headless Edge scenarios passed, including invalid entries, network failures, mobile layouts, both daily completion orders and account controls. [Captured states](testing/walkthrough.html) use fictional data with external media blocked. The browser harness ran outside CI. |
| Review | [Technical review and follow-up](DEMO.md#sprint-feedback-and-improvements) and [catalog comparison](data_sources_and_collection_guide.md#source-comparison). Human judgments remain separate. |
| Team acceptance | [Workbook](GROUP_13_PLAN.xlsx) contains twelve user checks, a proposed review schedule and data review rows. Register the tester, exact commit and result. The earlier check on Thắng’s machine covered Sprint 1 only. |

**Workbook progress.** The lead marked preparation and Sprints 1 and 2 delivered. The plan counts completed task points and excludes optional Challenges. Sprint 3 and final acceptance remain in progress. Delivery does not imply independent approval.

**Review boundary.** The following records distinguish earlier builds from the current candidate. The implementation is ready for peer review. The PR has not been accepted by the team in this record.

### Review findings on the candidate

| Review area | Result | Action |
| --- | --- | --- |
| Account state | [The completion transaction](../apps/api/routine.py) locks and refreshes the account before updating progress. The concurrent final-meal test passed. | Tuấn Anh checks the code and records an independent conclusion on PR #20. |
| Workout catalog | [Admin list](../apps/api/workouts/routes.py#L150) has a 200-row cap with no offset. The 150-entry fixture fits. | Record pagination as follow-up before expanding beyond 200. |
| Daily targets | The fixed portion model can yield no solution. A missing menu prevents completing a day. | Keep the no-match demonstration and disclose this constraint. |
| Data and media | Six exercise text differences and 25 entries with shared video URLs require attention. The 60 curated rows include ingredients. | Use the source comparison and record judgments in the workbook. |

### Daily goals and menu replacement

- The [updated walkthrough](sprints/SPRINT_3.md#demo-walkthrough) uses an account-specific demo calendar. The current meal counter resets on replacement or day advancement. Older logs remain in history.
- Local AI-assisted verification passed 175 backend tests on `fitness_test` and five Node tests. Concurrent final meal requests credited one day. The backend test client still reports a Starlette deprecation warning.
- A temporary PostgreSQL run completed nine consecutive demo days at 1,881 kcal and 150,000 VND with vegetarian meals. Every new day showed zero logged calories. No dish repeated from the previous plan. A downgrade to `f6a7b8c9d0e1` and upgrade restored the nine-day streak from logs.
- Headless Edge covered both completion orders, the day off, menu locking, a failed save, calorie reset, account isolation, re-login and mobile layouts. Teammates still need to review the rule changes on the submission build.

### Earlier interface verification before demo days

- The default screen is **Today**. The [demo instructions](../README.md#walk-through-the-redesigned-app) cover the account menu, planners, Progress and the separate Admin console.
- AI-assisted local checks passed the React production build, 173 backend tests on `fitness_test` (one Starlette test-client deprecation warning) and [five Node tests](../apps/web/tests/daily-summary.test.js). Alembic reported no new upgrade operations on the temporary database.
- A one-off headless Edge run used temporary PostgreSQL and blocked external media. Ten scenario groups passed, covering the fictional showcase, registration and profile, measurements and chart, workout guides and completion, plan replacement, meal generation and history, Member catalog restrictions, Admin lock/unlock, food editing, and recovery from failed reads. Selected screens were checked at 320–390 px. A forced meal completion failure left the meal available for retry.
- Live playback, individual content review and team acceptance remain separate checks. Previous commit-specific reports below describe the screens available at the time.

**Local release decisions, 3 December.** Thắng’s computer passed installation, startup and the Sprint 1 Member/Admin flows, as reported by the project lead on 3 December. The run date, build and individual step logs were not supplied. Challenges are deferred. [Decision register](PROJECT_SPEC.md#decision-register)

## What can we demonstrate?

| Area | Demonstrated | Still open |
| --- | --- | --- |
| Sprint 1 · Accounts and health | Member and Admin in separate tabs, profile, BMI, TDEE, history and recovery after failed requests. | Independent review of the worked examples and account rules on the submitted build. |
| Sprint 2 · Workouts | Admin catalog, plans for three goals, completion, persistence and streak. | Individually review 40 exercises and check the demo media with a connection. |
| Sprint 3 · Meals | Admin food editing, exact filters, paging, vegetarian meal generation, no match, saved plans and combined activity. [Walkthrough](sprints/SPRINT_3.md#demo-walkthrough) | Independent food review, team walkthrough and release sign-off. |

For new findings, read [the reader review](#reader-review-findings). For assignments, see [next handoffs](#next-handoffs). The [main specification](PROJECT_SPEC.md#definition-of-done) defines when a story can be marked Done.

## Repository and Verification

- **Sprint 3 · `d47e860`.** 173 backend tests passed. The React build, Edge walkthrough, database restart, upgrade and restore checks passed. [Observed results and remaining team checks](sprints/SPRINT_3.md#testing-review-and-handover)

### Earlier Sprint 1 and 2 verification

- [GitHub Actions](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/48468176292) passed on `d9a29fa`. The committed tree of `48f1940` matched that version. The results below include later local changes.
- **Backend and build.** `manage.py test` passed 156 tests with one Starlette/httpx deprecation warning. The Vite production build passed. The test guard rejected a mismatched database before cleanup.
- **Edge and FastAPI.** Two accounts retained separate identities. Session retry, interrupted logout, failed reads and saves, lock/unlock, and the non-positive resting energy case behaved as described in the [Sprint 1 test record](testing/SPRINT_1_TEST_PLAN.md#verification-record). The main Member tabs fit widths of 320, 360 and 390 px. The Admin view was checked at 390 px.
- **Workout.** Two imports retained 150 exercises. The three goals produced 4/4/3 sessions. A simulated 503 did not mark a session complete. A retry persisted after reload. For each of three sessions, two simultaneous requests returned 201 and 200 with one log. The same-day streak stayed at one. External media was blocked during the browser checks.
- **Database.** Temporary PostgreSQL 18 passed a fresh setup, an upgrade from `c3d4e5f6a7b8`, a downgrade and another upgrade. Existing sample records survived. `alembic check` found no schema differences. The local demo was then upgraded to `e5f6a7b8c9d0`. Counts and checksums of the pre-existing columns matched across all 11 application tables.

## Open Defects

The reported Sprint 3 issues were addressed locally. BUG-14 now returns 422 for prices beyond the PostgreSQL integer range. BUG-18 was addressed by removing inferred vegetarian and vegan labels from the USDA import and the ambiguous tofu dish. Check ingredient labels and estimates individually before acceptance.

## Reader review findings

<a id="food-test-cleanup"></a>
<a id="bug-19"></a>

| IDs | Current behavior |
| --- | --- |
| BUG-01, 12 | PR #19 uses the signed-in account for Workout and filters goals before limiting results. |
| BUG-02, 09, 10, 15–17 | Tabs use separate storage. Responses from a previous session cannot replace the current account. The UI distinguishes failed reads from empty data and warns when logout cannot be confirmed. |
| BUG-03 | The [shared pytest guard](../apps/api/tests/conftest.py) checks the engine and both database settings before cleanup. Use `manage.py test`. |
| BUG-04, 06–08, 19 | Login rechecks the locked account row before starting a session. New passwords use `bcrypt_sha256`. Validation rejects NUL and omits rejected values. A placeholder hash fails login cleanly. Existing bcrypt hashes retain their 72-byte limit. |
| BUG-05 | An invalid energy result keeps the BMI and returns `tdee: null` with status 200. |
| BUG-11, 13 | The migration restores measurement ownership and the history index. Workout plans and logs reference users. An import targeting an archived category returns 422. |

<details>
<summary>Earlier checkpoints and original reports for BUG-01 through BUG-19</summary>

These reports describe the versions under review at the time. Use the tables above for current status.

- **29 November · merged code and tests.** The checked commit, `5afbbf9`, included the workout and food screens merged through PR #15 on 28 November. GitHub Actions succeeded on that commit. The local suite passed 143 tests with one warning. [PR #15](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15) · [CI run 46154159494](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/46154159494)
- **29 November · fresh database.** Edge used a freshly migrated, isolated PostgreSQL database. After only `manage.py seed-demo`, the food list was empty and generating a `weight_loss` plan returned HTTP 422 because there were no exercises.
- **29 November · after importing both catalogs.** The imports supplied 150 exercises and 755 foods. Each catalog screen displayed the first 100 entries by default. A `weight_loss` plan contained four sessions. Marking one complete produced a streak of 1. The food screen filtered by a maximum price of 20,000 VND.
- **3 December · review evidence.** All six sampled PRs (#2, #6, #9, #12, #14 and #15) had zero submitted GitHub reviews. Whether teammates reviewed them offline is unknown. The human second-machine run is still pending. [Team verification record](testing/SPRINT_1_TEST_PLAN.md#verification-record)

### Earlier checkpoints

- **26 November.** At that checkpoint, PR #15 (`9894ccc`) was still on a separate branch. GitHub main was `1661aab`, a README-only change from `cf6bfa0`. The application, migrations, datasets and tests matched the 22 November browser and persistence run. [Commit comparison](https://github.com/DozenBro/group13-smart-nutrition-fitness/compare/cf6bfa0...1661aab) · [CI on 1661aab](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/45037131136)
- **API document check on 23 November.** All 15 documented method/path pairs match the generated OpenAPI schema. Four request examples and 13 successful response examples matched the declared models. Three handled error examples matched the routes’ status codes and messages. [Follow one request in Swagger](design/SPRINT_1_API.md#follow-one-request-in-swagger)

- Application source [cf6bfa0 on GitHub](https://github.com/DozenBro/group13-smart-nutrition-fitness/tree/cf6bfa0485c3d64faf225c20de2f9de4c9a27ac6) includes PRs #10–14. [PR #14](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/14) added the dashboard, chronological chart and Admin interface. The backend and Python tests match `7ea9c67`.
- **Backend and build.** In the 22 November local run, the existing suite passed **143 tests** with one Starlette/httpx deprecation warning in 28.96 s. A clean install from the committed frontend lockfile and the Vite build passed with 34 modules. The database tests used a fresh PostgreSQL 18 review cluster. The workout API fixtures use SQLite. The 47 arithmetic cases also passed alone in a clean terminal using the [calculation test command](testing/SPRINT_1_TEST_PLAN.md#calculation-examples). [GitHub Actions for this commit](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/45023673685)
- **Browser and persistence.** Headless Edge ran the built React app against FastAPI and the isolated PostgreSQL database. A new browser login recovered both measurements and the profile after restarting the API and PostgreSQL. The test plan records observed results and the checks awaiting teammates. [Sprint 1 evidence](testing/SPRINT_1_TEST_PLAN.md#verification-record)
- **Earlier UI evidence.** The PR #14 pass comprised **six checks in total**: one actual React server render of the chart and five controlled component checks. It established the dashboard failure in BUG-15. The later Edge run adds browser evidence for the scenarios named above.
- **Catalog evidence.** The seeder inserted 755 rows into a fresh review database. The default food list returned 100 and its largest response returned 200. Counts on teammates’ machines depend on their own imports.

### Original defect reports

**P1** marks wrong-account access or a risk of data loss. **P2** marks an incorrect result or misleading behavior under the conditions shown. Names indicate the role best placed to take the next step. Use the story/PR review to record the actual owner and acceptance.

### BUG-01 — Workout trusts caller-supplied identity and role (P1)

Workout routes still use temporary identity and role headers. Earlier API checks showed that the workout module could allow operations without a verified session, including for a locked account. Đạt and Tuấn Anh should use the shared session and role dependencies and cover them with authorization tests. [Workout routes](../apps/api/workouts/routes.py)

### BUG-02 — Two tabs can mix displayed user and request token (P1)

An open form keeps the original Member on screen, while each outgoing request reads the latest token from shared browser storage. An account change in another tab can therefore send edits to the wrong account. Bảo should synchronize account changes across tabs and invalidate stale forms. Evidence comes from source and a controlled JavaScript check. [Request client](../apps/web/src/shared/api.js) · [App session state](../apps/web/src/main.jsx)

### BUG-03 — Food test cleanup can delete the wrong catalog (P1)

- Location: [test_foods.py](../apps/api/tests/test_foods.py), `clean_foods_table`.
- It executes unfiltered `DELETE(Food)` and commits without verifying an isolated
  target. Running plain pytest with a demo DATABASE_URL can remove its catalog.
- The audit invoked the real test against a disposable SQLite canary, with no
  TEST_DATABASE_URL. The child test passed, but the canary was deleted.
- Expected: reject unsafe configuration before mutations, verify the actual
  connection target, and use controlled test isolation. `manage.py test` selects
  fitness_test, but the fixture itself remains unsafe outside that command.
- Suggested owners: Thắng with Tuấn Anh/Hưng. The fixture guard remains open on this commit.

### BUG-04 — Login racing with a lock leaves a live token after unlock (P2)

Login and account locking can commit in an order that leaves a session outside the lock operation’s revocation set. Earlier isolated PostgreSQL checks showed that the affected session was denied while locked and became usable after unlock. Tuấn Anh and Đạt should coordinate the database operations and verify the session lifecycle under concurrency. [Login](../apps/api/accounts/auth.py) · [Account locking](../apps/api/accounts/admin.py)

### BUG-05 — Estimate returns 500 for inputs accepted by its APIs (P2)

- Location: [health_api.py](../apps/api/health/estimates.py), `get_estimate`.
- Female/78/sedentary profile was accepted (200); 1 kg/50 cm measurement was accepted
  (201). The helper rejected nonpositive resting energy and the estimate returned 500.
  These inputs satisfy current software limits; that does not make them realistic.
- Expected: agree an unavailable/validation response and handle the helper's rejection;
  do not substitute a fabricated TDEE. Add an endpoint test, not only the existing pure test.
- Suggested owners: Tuấn Anh with Tá Anh/Thắng for the rule and expected example.

### BUG-06 — Accepted password suffixes are ignored by bcrypt (P2)

The input contract counts up to 128 characters while the current hashing configuration effectively uses up to 72 bytes. Accepted passwords can therefore be treated as equivalent. Tuấn Anh should align validation with hashing and document the UTF-8 boundary in D-03. [Input schema](../apps/api/accounts/schemas.py) · [Password hashing](../apps/api/accounts/passwords.py)

### BUG-07 — NUL in a schema-valid password produces 500 (P2)

The length check accepts input the hashing library rejects. Registration and login can then return a server error instead of actionable validation. Tuấn Anh should validate unsupported input before hashing and add coverage for both paths. [Authentication](../apps/api/accounts/auth.py)

### BUG-08 — The unseeded migration demo account has an invalid hash (P2)

- Migration [002_auth_and_ownership.py](../apps/api/migrations/versions/002_auth_and_ownership.py)
  inserts `placeholder_hash_for_demo`; login calls verify_password without handling
  an unrecognized hash. Before optional seed-demo replaces it, login to that account
  returns 500 instead of rejected credentials. Confirmed in the disposable audit DB.
- Expected: no usable placeholder credential and a controlled response to invalid
  stored credentials. Preserve existing applied migration history when designing the fix.
- Suggested owner: Tuấn Anh. Scope is the unseeded account, not all login attempts.

### BUG-09 — Temporary session-check failures erase a valid token (P2)

- Location: [main.jsx](../apps/web/src/main.jsx), startup checkSession catch.
- `/auth/me` network errors and 503 take the same path as invalid authentication:
  localStorage token is removed, so reconnecting cannot restore the session.
- Expected: invalidate on authentication rejection; show an error/retry state for
  temporary failures. Evidence is source/controlled JS, not a browser run.
- Suggested owner: Bảo.

### BUG-10 — An old 401 response can clear a newer session (P2)

- Location: [ProfileView.jsx](../apps/web/src/features/accounts/ProfileView.jsx) and
  [MeasurementsView.jsx](../apps/web/src/features/health/MeasurementsView.jsx), and the new
  [AdminView.jsx](../apps/web/src/features/admin/AdminView.jsx), with
  main.jsx's unconditional handleSessionExpired.
- Delay a request's 401; log out and log into another account; let the old response
  arrive. Its callback can clear the new token/user even after its view unmounted.
- Expected: cancel/ignore obsolete responses or associate them with their originating
  session. Evidence is source and a controlled JS probe, not browser acceptance.
- Suggested owner: Bảo.

### BUG-11 — Workout migration weakens measurement ownership (P2)

- Location: [3df7e9b8317c migration](../apps/api/migrations/versions/3df7e9b8317c_add_workout_tables.py)
  and [models.py](../apps/api/core/models.py), Measurement.
- The current head allows NULL user_id and removes ix_measurements_user_created,
  undoing the earlier account revision. The audit reflected nullable=true, no history
  index, and successfully flushed an ownerless row before rolling back that probe.
- Expected: model and a corrective migration preserve the agreed ownership invariant,
  without guessing owners or destroying data. Authenticated API writes already assign
  an owner; that does not restore a physical database constraint.
- Suggested owners: Tuấn Anh with Đạt reviewing the shared-schema change.

### BUG-12 — Exercise goal filtering runs after LIMIT (P2)

- Location: [workout_api.py](../apps/api/workouts/routes.py), `list_exercises`.
- In one category, alphabetically first exercise was muscle_gain and the next was
  weight_loss. Querying weight_loss with limit=1 returned [], while limit=2 returned
  the matching exercise. The query limits before the Python goal filter.
- Expected: filter the eligible catalog before limiting results.
- Suggested owner: Đạt.

### BUG-13 — Import reports success under an archived category (P2)

- Location: [workout_api.py](../apps/api/workouts/routes.py), `import_exercises`.
- Archive an empty category (204), then batch-import an approved exercise using its
  name. Import returned 200/created=1, but the member catalog was empty because the
  parent remained inactive. Ordinary exercise creation checks active categories.
- Expected: define and enforce reject/reactivate behavior consistently; do not report
  a usable approved import while hiding it through an inactive parent.
- Suggested owner: Đạt, with data review by Thắng.

### BUG-14 — Oversized food price becomes a database error (P2)

- Location: FoodInput in [main.py](../apps/api/main.py), price_vnd.
- Price 2147483648 passes the current API field's lower-bound check but exceeds the
  PostgreSQL INTEGER column; create returned 503 after a DataError.
- Expected: bound the API input to the agreed/database range and return validation
  feedback. This is an input-validation defect, not evidence the database was offline.
- Suggested owners: Thắng with Tuấn Anh.

### BUG-15 — Estimate failure hides available history or leaves stale metrics (P2)

- Location: [MeasurementsView.jsx](../apps/web/src/features/health/MeasurementsView.jsx),
  `loadDashboard` and `save`, introduced by PR #14.
- Initial load uses Promise.all and updates neither result unless both requests succeed.
  In a controlled component probe, measurements returned two rows while estimate failed;
  the screen rendered "No measurements yet" and first-measurement guidance. The known
  BUG-05 estimate failure is a real backend trigger for this frontend regression.
- On save, a successful measurement POST updates rows and announces "Dashboard updated"
  before estimate refresh. If the refresh fails, a controlled probe showed that success
  message together with an error and the previous latest-BMI value.
- Expected: keep history/BMI availability independent from estimate failure, clearly mark
  unavailable/stale metrics, and distinguish a saved measurement from a failed refresh.
- Evidence: source and controlled execution of the actual component handlers; not a
  browser run. Suggested owner: Bảo, coordinating BUG-05 with Tuấn Anh.

### Original reader findings

### BUG-16 — Interrupted logout looks complete (P2)

- **What a Member sees.** When the logout request fails before it reaches FastAPI, the app returns to the sign-in screen and gives no indication that server-side logout is unconfirmed.
- **Evidence.** Edge displayed that outcome when the test interrupted the logout request. Code inspection shows the UI clears local session state in `finally` and the backend records revocation only when the request reaches the handler. The browser check observed the UI and did not inspect or replay a session token. [UI handler](../apps/web/src/main.jsx) · [Logout endpoint](../apps/api/accounts/auth.py)
- **Next step.** Bảo with Tuấn Anh, US-A02 AC3. Distinguish confirmed logout from an unavailable server and give the user a way to retry. Check the ordinary success and interrupted paths.

### BUG-17 — A failed first read looks like an empty profile or account list (P2)

- **What a reader sees.** With a saved profile, an unavailable service produces both an error and “Your profile is not set yet.” In Admin, the same failure produces both an error and “No accounts found.”
- **Evidence.** In Edge, an intercepted `503` on each view’s first read produced those messages. Reloading after service recovery displayed the existing profile or accounts. Each component renders its initial empty value after the request fails. [Profile view](../apps/web/src/features/accounts/ProfileView.jsx) · [Admin view](../apps/web/src/features/admin/AdminView.jsx)
- **Next step.** Bảo, US-H01 and US-AD01. Reserve the empty message for a successful empty read. Show a retry action when a read fails. Verify the empty, unavailable and recovered states separately.

### BUG-18 — Food preparation labels can contradict the vegan tag (P2)

- **What the data says.** The committed USDA records for mashed potatoes prepared with whole milk and butter (`fdc_id=168555`) and pasta made with egg (`fdc_id=168901`) both contain the exact tag `vegan`. The importer assigns dietary tags by food category, so an exact-match filter would still return these records. [CSV](../data/vietnamese_foods.csv) · [Importer rules](../scripts/import_usda_foods.py)
- **Next step.** Thắng with Tá Anh, US-AD03 AC4 and future US-M01 AC1. Review tags against the actual prepared food, correct the committed data, and decide how to update existing seeded rows. The seeder skips matching names. Use these two foods as regression cases. [Seeder](../apps/api/nutrition/seed_foods.py)

### BUG-19 — Validation errors can echo a rejected password (P2)

- **Effect.** The registration and login success models omit credentials. A validation error can include the rejected password in the response returned to the submitting client. That conflicts with US-A01 AC3 and makes a copied error response unsuitable as shared demo evidence.
- **Evidence.** Inspection of the installed FastAPI 0.165.0 and Pydantic 2.14.3 code shows that validation retains rejected input and the registered default handler serializes those details. Both auth input schemas use ordinary strings. This finding concerns the client’s validation response. Application or proxy logs were not inspected. [Authentication schemas](../apps/api/accounts/schemas.py) · [Application error handlers](../apps/api/main.py)
- **Next step.** Tuấn Anh should return only safe validation details for credential fields, preserving the field name and a useful message. Confirm the result with a regression assertion that only checks for absence of the sensitive value.

</details>

### Two limits that affect future features

| Area | Effect at this commit | Decision or improvement |
| --- | --- | --- |
| **Browsing the food catalog** | The app now supports 12 results per page, filters, exact tags and search. The API supports up to 200 rows per request. | Verify catalog labels during the food review. [List route](../apps/api/nutrition/foods.py) |
| **Explaining a saved workout** | Older plans lack the original template text. They show the saved session count and disclose the missing rule. New plans store both the template and selection rule. | Keep earlier sessions and logs intact. [Regression tests](../apps/api/tests/test_workout_api.py) |

## Disclosed Limitations and Decisions

- Admin-only food mutations, exact tags, search and paging are implemented. A fresh catalog has 767 entries. Only 33 are eligible as complete meals, including 11 with a vegetarian tag.
- One serving per meal can make some energy and budget combinations infeasible. Prices and nutrition estimates are for demonstration. External photo availability is unverified.
- Local fixture commands use printed credentials. `create-admin` reports a locked account or a non-Admin using that address. The API rejects self-locking. Ask another Admin to unlock a locked account.
- Food source strings and generated exercise approval flags are not independent data
  review. Food servings mix curated portions with USDA per-100-g entries; prices are
  estimates unless separately sourced and reviewed.
- Automated backup and restore passed on a temporary database. Record separate human acceptance on the final build.

## Next Handoffs

| Who | What to review next | Evidence that would close the work |
| --- | --- | --- |
| Bảo with Tuấn Anh | Session and dashboard recovery | Confirm tab isolation, failed reads and interrupted logout on the submission build. |
| Tuấn Anh with Đạt | Account lock and migrations | Review the concurrency test, owner constraints and legacy plan fallback. |
| Tá Anh with Thắng | Calculation boundaries | Independently check [H-01 and H-02](testing/SPRINT_1_TEST_PLAN.md#calculation-examples). |
| Thắng with Tuấn Anh and Hưng | Sprint 3 acceptance | Record 60 individual food checks and repeat the meal walkthrough on the submission build. |
| Đạt with Thắng | Exercise data | Record the 40 reviewed exercises, sources, suitability and external media checks. |
| Hưng with the team | Repeat the [walkthrough](testing/SPRINT_1_TEST_PLAN.md#remaining-acceptance-checks) | Record tester, commit, environment and results on the submission build. |
