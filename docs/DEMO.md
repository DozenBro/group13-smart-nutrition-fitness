# Group 13 demo and release review

**Application build [a9d2a5f](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/a9d2a5fb3674918edb9d4fa6856d43b81b8cac62) · [PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20)**

The application links health measurements, goal-based exercise plans and Vietnamese meals. The demo shows how user feedback changed a business rule and how tests protect the change. Use [the report](PROJECT_REPORT.docx), [story-to-test matrix](testing/TRACEABILITY.md) and [team plan](GROUP_13_PLAN.xlsx) alongside this guide.

## Before presenting

1. Check out the PR branch and follow the [installation instructions](../README.md#installation). Record `git rev-parse HEAD` and the machine in the Acceptance sheet. Back up existing local data before upgrading. Use a clean test installation for exact meal totals.
2. Launch with `.\START.cmd`. Open [the app](http://127.0.0.1:8013) and [Swagger](http://127.0.0.1:8013/docs). Create the [local Admin](../README.md#demo-accounts-and-data) and open a second tab directly from the address bar. Use fictional accounts only.
3. Close unrelated tabs. Check media before the talk. For a fallback, open [the screen walkthrough](testing/walkthrough.html) in a local browser after cloning. Keep its screens folder beside it. Use the arrow keys to step through the captured interface or choose a view from the menu.
4. Use a fresh Member for the numbers below. The optional showcase script uses a **different** profile and has already completed breakfast and one workout. Keep it for a short alternative demo.

## Eight minute presentation

These are proposed speaking assignments. Each speaker should explain the relevant code and state what they personally checked. The time slots are rehearsal estimates.

| Time | Speaker | On screen | Suggested narrative |
| --- | --- | --- | --- |
| 0:00–0:45 | Tá Anh | [Member journey](design/journey.png) | A student wants a daily menu that fits a budget and a workout schedule that tracks progress. The local demo combines the two on one account. |
| 0:45–1:45 | Tuấn Anh | [Architecture](design/architecture.png), [database](design/schema.png), Swagger | Sign in. The API resolves the account from a Bearer session. Show GET /api/auth/me without exposing a token. Explain why a Member cannot edit another account. |
| 1:45–2:55 | Bảo | [Profile](testing/screens/profile.png), [Progress](testing/screens/progress.png), [mobile](testing/screens/mobile.png) | Enter 25, Male, Moderately active. Record 69 kg and then 70 kg at 175 cm. Show BMI 22.86 and 2,594.31 kcal. Invalid height leaves history intact. |
| 2:55–4:00 | Đạt | [Workout goal](testing/screens/goal.png), [exercise guide](testing/screens/guide.png) | Generate a Maintenance plan. Show sets and rest. Complete the first session. The account needs three meals before earning a day. A new goal cannot grant a second workout today. |
| 4:00–5:25 | Thắng | [Meals](testing/screens/menu.png), [no match](testing/screens/no-match.png) | Vegetarian at 150,000 VND yields 2,565 kcal for 135,000 VND. Try 1 VND. The old menu remains. Close preferences and log breakfast. Partial menus cannot be replaced. |
| 5:25–6:50 | Hưng | Today, [completion sequence](design/completion.png), [concurrency test](../apps/api/tests/test_meals.py#L267) | Finish lunch and dinner. Streak becomes one and calories reset. On the rest day, Vegetarian at 200,000 VND works. Finish three meals to start the next training day. Explain how two requests give one credit. |
| 6:50–7:30 | Tuấn Anh | [Admin console](testing/screens/admin.png) | Lock the fictional Member from the other tab, then reload the Member tab. Unlock and sign in again. The old session remains revoked and history survives. |
| 7:30–8:00 | Tá Anh | [Test matrix](testing/TRACEABILITY.md) and [CI](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/50494913319) | Trace US-S01 to a test. State one limit of the demo clock and one limit of the catalog. Identify the remaining human checks. |

## Engineering discussion

| Question | Evidence to explain |
| --- | --- |
| Why a single API? | One transaction can store a log and award a streak. Each feature has its own routes and rules. Inspect [the shared service](../apps/api/routine.py). |
| Can the same action count twice? | Lock the account row, re-read the latest state, check the log and commit once. One simultaneous response creates the log, the other returns the existing state. |
| How are the meals ranked? | [Selection](../apps/api/nutrition/planner.py) excludes yesterday's menu. During replacement it prefers fewer repeated items, then smaller calorie error, lower cost and IDs. With B, L and D eligible portions, the search examines up to B × L × D triples. |
| What if no plan exists? | Only 33 portions qualify as meals, 11 vegetarian. At 3,000 kcal and 150,000 VND the current catalog has no solution. A bigger budget cannot always help. |
| How is this a simulation? | A complete day advances the account immediately. A real calendar gap can reset the streak. The feature demonstrates transitions without waiting overnight. |
| What did AI contribute? | The shared work includes AI-assisted implementation, test execution, refactoring, source comparison and report drafting. Each person should identify one suggested change, how they checked it and any limitation they found. |

## Sprint feedback and improvements

This retrospective uses reported observations and Git changes. It does not assert that a meeting took place.

| Stage | Observed problem | Change and evidence | Next check |
| --- | --- | --- | --- |
| Sprint 1 | A failed energy estimate could obscure a saved measurement. | The dashboard preserves BMI and history. See `bebd084` and the H02 and H05 cases. | Bảo repeats the failure and retry on the candidate. |
| Sprint 2 | A long list of instructions hid the session and its next action. The goal filter could miss matching exercises. | The plan separates the catalog and details. The API filters before the limit. See `19ee30d` and `48f1940`. | Đạt verifies media, mobile layout and goal changes. |
| Sprint 3 | The dashboard counted calories from replaced menus and the streak rule was unclear. | `0f4e2d2` scopes calories to the current menu. Daily goals require all three meals and a workout on training days. The tests cover stale menus and simultaneous writes. | Hưng repeats U07–U09. Thắng checks the two-day catalog example. |
| Integration | File locations made it hard to follow a feature across layers. | `a9d2a5f` groups the API and web by feature. CI and the local launcher use the new paths. | Tuấn Anh checks the migration on a second machine. |

## Six review assignments

The original work plan assigns responsibility by course week. The table below groups relevant changes for each person to inspect. A commit is a reference for discussion, not a claim that the assigned person authored it. PR #20 records the Git history.

| Assigned member | Planned work periods | Evidence to open | One decision to defend |
| --- | --- | --- | --- |
| Tá Anh | W9 scope, W10–11 indicators, W16 report | [Calculation tests](../apps/api/tests/test_health.py) and [business rules](PROJECT_SPEC.md#business-rules) | Why BMI can be shown without a complete energy profile. |
| Tuấn Anh | W10 accounts, W11 ownership, W12 and W15 migrations | [Admin lock](../apps/api/accounts/admin.py) and [migration](../apps/api/migrations/versions/a70c21b6e439_account_routine.py) | How the server preserves history while rejecting another account’s access. |
| Bảo | W10–11 health screens, W12–13 workouts, W14–15 meals | [Screen walkthrough](testing/walkthrough.html) and [refresh logic](../apps/web/src/shared/useSnapshot.js) | How the UI handles a successful save followed by a failed estimate request. |
| Đạt | W12 data and selection, W13 logging, W15 combined goals | [Workout planner](../apps/api/workouts/planner.py) and [calendar tests](../apps/api/tests/test_routine.py) | How the server selects exercises and prevents a goal change from skipping a rest day. |
| Thắng | W9 data format, W14 serving review, W15 meal ranking | [Food sources](data_sources_and_collection_guide.md#source-comparison) and [planner](../apps/api/nutrition/planner.py) | Why the second day can fail at the same budget. |
| Hưng | W10 setup, W11 and W13 regression, W15–16 release | [CI workflow](../.github/workflows/ci.yml) and [test database guard](../apps/api/tests/conftest.py) | Which results are repeatable in CI and which depend on a human tester. |

Each person can use one PR comment to record the actual time, task ID, work performed, AI suggestion, personal check, observed outcome and peer feedback. Include a screenshot or test link. If the only contribution was review, identify the change reviewed and the decision made.

## Release checklist

- Open **Review shifts** in the workbook. The schedule is proposed. Use the original course weeks for planning and Git for historical authorship. Each member enters their actual time, contribution, AI assistance, evidence link and review conclusion.
- In **Acceptance**, use Pass only after observing the expected behavior. For failures include the steps, actual outcome, issue link and rerun on the corrected commit. Record the tester and environment.
- In **Food checks** and **Exercise checks**, record source, serving or movement, reviewer, date and findings. Check the original link before claiming a video works.
- Capture the independent PR review and CI result on the final SHA. Tá Anh records a release decision with Hưng. Keep the branch open until the team approves the candidate.

## Design sources

| Diagram | Editable source | What to show |
| --- | --- | --- |
| [Architecture](design/architecture.png) | [Mermaid](design/architecture.mmd) | React, server checks and storage. The arrows describe dependencies and data flow. |
| [Database](design/schema.png) | [Mermaid](design/schema.mmd) | All 14 tables and their foreign keys, with selected attributes. A workout log is unique per user and session. |
| [Completion](design/completion.png) | [Mermaid](design/completion.mmd) | Meal logging, retries and atomic day advancement. |
| [Navigation](design/journey.png) | [Mermaid](design/journey.mmd) | Member and Admin flows. Rest days need the meals alone. |

The [screen walkthrough](testing/walkthrough.html) is a post-implementation click-through of 15 real screens and states. It is evidence of the delivered interface. If the course requires a dated Figma prototype, attach the original design separately.
