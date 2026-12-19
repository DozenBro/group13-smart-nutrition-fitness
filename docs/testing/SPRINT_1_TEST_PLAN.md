# Sprint 1 test plan and demo walkthrough

Use this with the running app and a new fictional Member. The Member flow takes you from an empty account to a saved profile, two measurements and a chart. The Admin flow uses the same fictional account. Start the app and prepare the optional Admin account using the [README](../../README.md#running-the-application).

## Member walkthrough

| Step | What to do in the browser | What you should see |
| --- | --- | --- |
| 1 · Create an account | Open the app, select **Register**, enter a fresh fictional email and a fictional password such as `CourseDemo25!`, and press **Register** under the form. Then use **Log in** with the same details. | The login form reports that the account was created. After login, **Today** shows the setup prompt. Your email appears in the sidebar or mobile account menu. |
| 2 · Get a BMI before adding a profile | Select **Log measurement**, enter **69 kg** and **175 cm**, then **Save measurement**. Open **Progress**. | The table contains one record with BMI **22.53**. **Estimated TDEE** links to the missing profile. |
| 3 · Complete the profile | Select **Complete health profile**. Enter **25** years, **Male** and **Moderately active (3–5 days/week)**. Select **Save changes**, then reopen **Health profile**. | All three values persist and **Save changes** is disabled until you edit a field. |
| 4 · Compare two measurements | Return to **Progress** and select **Log measurement**. Enter **70 kg** and **175 cm**, then save. Switch the chart between **Weight (kg)** and **BMI**. | Latest BMI is **22.86**. TDEE shows **2,594 kcal/day** and **Calculation details** shows **2594.31 kcal/day**. The newest table row is 70 kg. The weight chart goes **69 → 70** and the BMI chart **22.53 → 22.86** from left to right. |
| 5 · Check validation and refresh | Reload the page, open **Progress** and choose **Log measurement**. Try saving **70 kg** with height **0 cm**. | Reload restores both rows and the estimate. The invalid height produces an error. The table still has two rows. |
| 6 · Check persistence after restart | Stop the server with `Ctrl+C`. From the repo root run `.\.venv\Scripts\python.exe manage.py stop-db`, then `.\START.cmd`. Open the app and sign back into the same account if prompted. | Both measurements, the saved profile, BMI **22.86** and TDEE **2594.31 kcal/day** are still present. |

### Calculation examples

Use the current profile and latest measurement. BMI is weight in kg divided by height in metres squared. For TDEE, calculate resting energy as `10 × kg + 6.25 × cm − 5 × age + coefficient`, where the coefficient is +5 for male and −161 for female. Multiply by the [activity factor](../../apps/api/health/calculations.py) before rounding half up to two decimal places. [Mifflin–St Jeor source](https://pubmed.ncbi.nlm.nih.gov/2305711/)

| Case | Input | Expected result |
| --- | --- | --- |
| H-01 | 70 kg, 175 cm, 25, male, moderately active | BMI 22.86. TDEE = 1673.75 × 1.55 → 2594.31 kcal/day. |
| H-02 | 60 kg, 165 cm, 30, female, lightly active | BMI 22.04. TDEE = 1320.25 × 1.375 → 1815.34 kcal/day. |
| Software boundary | 0.01 kg, 50 cm, 78, female, sedentary | BMI 0.04. TDEE unavailable. The measurement stays in history after refresh. |

For a database-free check, run `.\.venv\Scripts\python.exe -m pytest --noconftest -q apps/api/tests/test_health.py` from the repository root. Thắng records the independent calculation review separately.

## Admin walkthrough

1. Log out of the fictional Member account. Log in with the local Admin fixture from the README and open **Admin console → User accounts**.
2. Find the **fictional Member you just created**. Select **Lock**. Their row should change from **Active** to **Locked** and offer **Unlock**.
3. Select **Unlock** on that same row. It should return to **Active**. Log out, sign back in as the Member, and check both records under **Progress**.

## Verification record

**Local regression run after PR #19** — The working tree based on `48f1940` passed 156 backend tests with one Starlette/httpx warning and a React production build. Edge ran against a temporary PostgreSQL 18 database. These automated checks are separate from the team’s review.

| Scenario | Observed |
| --- | --- |
| Member and Admin | Registration, profile, two measurements, invalid input, reload, lock, unlock and fresh login passed. Login during locking was tested separately in [test_admin.py](../../apps/api/tests/test_admin.py). |
| Two tabs and network failures | Each tab retained its own account on refresh. A simulated 503 on the session check allowed retry. Interrupted logout showed a warning. Failed profile, history and account reads recovered on retry. |
| TDEE and failed saves | The boundary case above returned 200 with a null TDEE and kept all rows. An interrupted save showed an error and left the previous two rows intact. |
| Mobile | Main navigation fitted at 320, 360 and 390 px. The Admin exercise catalog was checked at 390 px. |

### Earlier runs

**22 November 2026 · application commit `cf6bfa0` · automated review on one Windows machine.** Headless Microsoft Edge 158 used the built React interface, FastAPI and a freshly migrated PostgreSQL 18 database on isolated localhost ports. The browser steps below used the actual API except where a simulated connection failure is named.

| Scope | Observed result | Related stories |
| --- | --- | --- |
| Registration, login, valid profile, missing-profile guidance | New Member reached an empty dashboard, then saw the three missing fields and could save the profile. | US-A01, US-A02, US-H01, US-H04 |
| Measurements, formulas and chart | Two rows, correct ordering in table and both chart modes, expected BMI/TDEE, refresh retained rows, zero height rejected. | US-H02, US-H03, US-H04, US-H05 |
| API and PostgreSQL restart | Both processes restarted against the same isolated database. A fresh browser login recovered the profile, both measurements and the expected estimate. | US-H01, US-H02, US-H05 |
| Sequential Admin actions | Admin listed accounts and locked/unlocked the fictional Member. The Member could log in again and see their measurements. | US-AD01 |
| Failed reads and interrupted logout | Simulated `503` responses produced misleading empty states for a saved profile and the account list. When the logout request was interrupted before delivery, the sign-in screen appeared with no warning. | [BUG-16 and BUG-17](../PROJECT_STATUS.md#reader-review-findings) |
| Build and backend tests | A clean `npm ci` and Vite build succeeded with 34 modules. npm flagged esbuild’s install script for review. The existing Python suite passed 143 cases with one Starlette/httpx deprecation warning. | S1-10 |

**23 November follow-up.** Commit `1661aab` changed the README only. The [API walkthrough](../design/SPRINT_1_API.md#follow-one-request-in-swagger) was checked against 15 generated OpenAPI operations and 20 documented JSON examples. The local browser run above belongs to `cf6bfa0`. [CI at `1661aab`](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/45037131136)

**29 November 2026 · `5afbbf9`.** The local backend suite passed 143 tests with one warning in 22.81 seconds. Vite built 36 modules. On one Windows machine, automated Edge showed an empty food catalog after `seed-demo` alone, and workout generation reported that it needed five exercises and found zero. After separate imports of 150 exercises and 755 foods, the browser displayed four workout sessions. Completing one showed a streak of one. Both catalogs displayed 100 entries and every food shown under the 20,000 VND maximum met the filter. [CI at `5afbbf9`](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/46154159494)

**Second-machine result (lead report received 3 December).** Thắng’s computer passed installation, startup and the Sprint 1 Member/Admin flows, as reported by the project lead on 3 December. The run date, build and individual step logs were not supplied. Workout and Foods have their own evidence above.

**3 December automated check.** The original health and workout logic suites passed all 62 cases. The current standalone command `python -m pytest --noconftest -q apps/api/tests/test_health.py apps/api/tests/test_workout_logic.py` passed 52 cases without a database. Run `python manage.py test` for the full suite, including the separate [calendar tests](../../apps/api/tests/test_routine.py).

### Remaining acceptance checks

| Check and acceptance criteria | Owner / reviewer | Evidence to record |
| --- | --- | --- |
| S1-10 · Installation and Sprint 1 Member/Admin flows | Thắng’s machine / project lead report | Passed at flow level. Use the worksheet below for subsequent regression runs. |
| Session, account and recovery checks · US-A02 AC3–AC4, US-H05 AC3–AC4, US-AD01 AC2–AC3 | Tuấn Anh and Bảo / Đạt | Repeat the regression scenarios on the submission build and record the reviewer’s result. |
| D-02 calculation and D-03 account rules · US-H04 AC1–AC2, US-A01 AC2–AC3, US-A02 AC1/AC3 | Tá Anh / Thắng for D-02 and Tuấn Anh / Đạt for D-03 | Enter the independent implementation checks in the [Sprint 1 human review record](../sprints/SPRINT_1.md#human-review-record). |
| S1-10 local environment and S1-11 evidence | Hưng / Tá Anh | D-06 is local-only. Link the tested build and any outstanding release findings. |

For any later regression run, enter the tester, date, commit, OS, browser and tool versions once. Copy the row for each walkthrough step or AC checked. If setup stops early, record the first failing command or step, mark the later steps pending, and name the follow-up owner. [Sprint 1 backlog](../sprints/SPRINT_1.md#testing-and-acceptance) · [Definition of Done](../PROJECT_SPEC.md#definition-of-done)

Tester / date: _____ · Commit: _____ · OS / browser / tool versions: _____

| Step or AC | Command or browser action | Expected | Observed | Pass / fail / blocked / pending | Evidence or issue and follow-up owner |
| --- | --- | --- | --- | --- | --- |
| _Next team run_ | | | | Pending | |
