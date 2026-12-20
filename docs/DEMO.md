# Group 13 demo and release review

**Application build [9b7f9c0](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/9b7f9c0615c63154344d5ad64e5c2eb165b1408a)**

[Report](overall/PROJECT_REPORT.docx) · [Design and diagram sources](design/README.md) · [Test matrix](testing/TRACEABILITY.md) · [Workbook](overall/GROUP_13_PLAN.xlsx)

**What to show** — Complete a training day, then a rest day. Explain why a second click cannot earn another day. The two-reading demo is shorter than the formal U02–U03 workbook run.

## Before presenting

1. Use the agreed submission commit and follow the [installation instructions](../README.md#installation). Record `git rev-parse HEAD` and the machine in the Acceptance sheet. Back up existing local data before upgrading. Use a clean test installation for exact meal totals.
2. Launch with `.\START.cmd`. Open [the app](http://127.0.0.1:8013) and [Swagger](http://127.0.0.1:8013/docs). Create the [local Admin](#demo-accounts-and-data) and open a second tab directly from the address bar. Use fictional accounts only.
3. Close unrelated tabs. Check media before the talk. For a fallback, open [the screen walkthrough](testing/walkthrough.html) in a local browser after cloning. Keep its screens folder beside it. Two meal captures show the updated menu. The other 13 illustrate the earlier build. Use the current acceptance criteria for meal totals. The original UI prototype remains unlinked. Use the arrow keys to step through the captured interface or choose a view from the menu.
4. Use a fresh Member for the numbers below. The optional showcase script uses a **different** profile and has already completed breakfast and one workout. Keep it for a short alternative demo.

## Eight minute presentation

These are proposed speaking assignments. Each speaker should explain the relevant code and state what they personally checked. The time slots are rehearsal estimates.

| Time | Speaker | On screen | Suggested narrative |
| --- | --- | --- | --- |
| 0:00–0:45 | Tá Anh | [Member journey](design/diagrams/journey.png) | A student wants a daily menu that fits a budget and a workout schedule that tracks progress. The local demo combines the two on one account. |
| 0:45–1:45 | Tuấn Anh | [Architecture](design/diagrams/architecture.png), [database](design/diagrams/schema.png), Swagger | Sign in. The API resolves the account from a Bearer session. Show GET /api/auth/me without exposing a token. Explain why a Member cannot edit another account. |
| 1:45–2:55 | Bảo | [Profile](testing/screens/profile.png), [Progress](testing/screens/progress.png), [mobile](testing/screens/mobile.png) | Enter 25, Male, Moderately active. Record 69 kg and then 70 kg at 175 cm. Show BMI 22.86 and 2,594.31 kcal. Invalid height leaves history intact. |
| 2:55–4:00 | Đạt | [Workout goal](testing/screens/goal.png), [exercise guide](testing/screens/guide.png) | Generate a Maintenance plan. Show sets and rest. Complete the first session. The account needs three meals before earning a day. A new goal cannot grant a second workout today. |
| 4:00–5:25 | Thắng | [Meals](testing/screens/menu.png), [no match](testing/screens/no-match.png) | Use [U07–U08](../specs/acceptance-criteria/README.md#daily-goals). Compare the vegetarian menu with the failed budget search, then log breakfast and show what happens when trying to replace a partial menu. |
| 5:25–6:50 | Hưng | Today, [completion sequence](design/diagrams/completion.png), [concurrency test](../apps/api/tests/test_meals.py#L286) | Finish lunch and dinner. Show the new date, streak and calorie count. Complete [U09](../specs/acceptance-criteria/README.md#daily-goals) and explain how two requests give one credit. |
| 6:50–7:30 | Tuấn Anh | [Admin console](testing/screens/admin.png) | Lock the fictional Member from the other tab, then reload the Member tab. Unlock and sign in again. The old session remains revoked and history survives. |
| 7:30–8:00 | Tá Anh | [Test matrix](testing/TRACEABILITY.md) and [CI](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/50494913319) | Trace [UC-008](../specs/use-cases/README.md#uc-008) through US-S01 to a test. State one limit of the demo clock and one limit of the catalog. Identify the remaining human checks. |

### Meals before training

On a fresh account, repeat the same setup but leave the workout unfinished. The Meals bar starts at 0 of 2,595 kcal. Log all three meals, then refresh. Preferences stays disabled and all 2,595 kcal remain logged. Choose **Go to workouts** and complete the session. Day 2 starts at zero with a streak of one.

## Engineering discussion

| Question | Evidence to explain |
| --- | --- |
| Why a single API? | One transaction can store a log and award a streak. Each feature has its own routes and rules. Inspect [the shared service](../apps/api/routine.py). |
| Can the same action count twice? | Lock the account row, re-read the latest state, check the log and commit once. One simultaneous response creates the log, the other returns the existing state. |
| How are the meals ranked? | Compare [US-M01 AC4](../specs/003-meals-daily-goals/spec.md#us-m01) with the [planner](../apps/api/nutrition/planner.py). With B, L and D eligible portions, the search examines up to B × L × D triples. |
| What if no plan exists? | Show the [size of the eligible catalog](data_sources_and_collection_guide.md#from-catalog-portions-to-meals). At 4,000 kcal and 150,000 VND the current catalog has no solution. A bigger budget cannot always help. |
| How is this a simulation? | A complete day advances the account immediately. A real calendar gap can reset the streak. The feature demonstrates transitions without waiting overnight. |
| What did AI contribute? | The shared work includes AI-assisted implementation, test execution, refactoring, source comparison and report drafting. Each person should identify one suggested change, how they checked it and any limitation they found. |

## Sprint feedback and improvements

This retrospective uses reported observations and Git changes. It does not assert that a meeting took place.

| Stage | Observed problem | Change and evidence | Next check |
| --- | --- | --- | --- |
| Sprint 1 | A failed energy estimate could obscure a saved measurement. | The dashboard preserves BMI and history. See `bebd084` and the US-H02 and US-H05 cases. | Bảo repeats the failure and retry on the candidate. |
| Sprint 2 | A long list of instructions hid the session and its next action. The goal filter could miss matching exercises. | The plan separates the catalog and details. The API filters before the limit. See `19ee30d` and `48f1940`. | Đạt verifies media, mobile layout and goal changes. |
| Sprint 3 | The dashboard counted calories from replaced menus and the streak rule was unclear. | `0f4e2d2` scopes calories to the current menu. Daily goals require all three meals and a workout on training days. The tests cover stale menus and simultaneous writes. | Hưng repeats U07–U09. Thắng checks the two-day catalog example. |
| Integration | File locations made it hard to follow a feature across layers. | `a9d2a5f` groups the API and web by feature. CI and the local launcher use the new paths. | Tuấn Anh checks the migration on a second machine. |

## Six review assignments

The team roster and review assignments follow D-07. Use the [sprint records](../specs/README.md#feature-index) for individual tasks and PRs for actual contributions. These are planned weeks.

| Role and member | Responsibility and planned weeks | Evidence to open | One decision to defend |
| --- | --- | --- | --- |
| **A · Tá Anh** | W9 scope and acceptance criteria, W10–11 BMI and TDEE, W16 report | [Calculation tests](../apps/api/tests/test_health.py) and [business rules](../specs/README.md#feature-index) | Why BMI can be shown without a complete energy profile. |
| **B · Tuấn Anh** | W10 backend and sign-in, W11 ownership, W12 and W15 migrations | [Admin lock](../apps/api/accounts/admin.py) and [migration](../apps/api/migrations/versions/a70c21b6e439_account_routine.py) | How the server preserves history while rejecting another account’s access. |
| **C · Bảo** | W10–11 health UI and charts, W12–13 workout UI, W14–15 meal integration | [Screen walkthrough](testing/walkthrough.html) and [refresh logic](../apps/web/src/shared/useSnapshot.js) | How the UI handles a successful save followed by a failed estimate request. |
| **D · Đạt** | W12 exercise catalog and planning, W13 completion, W15 combined goals | [Workout planner](../apps/api/workouts/planner.py) and [calendar tests](../apps/api/tests/test_routine.py) | How the server selects exercises and prevents a goal change from skipping a rest day. |
| **E · Thắng** | W9 food sources and format, W14 serving review, W15 meal planning and ranking | [Food sources](data_sources_and_collection_guide.md#source-comparison) and [planner](../apps/api/nutrition/planner.py) | Why the second day can fail at the same budget. |
| **F · Hưng** | W10 setup and CI, W11 and W13 browser regression, W15–16 release verification | [CI workflow](../.github/workflows/ci.yml) and [test database guard](../apps/api/tests/conftest.py) | Which results are repeatable in CI and which depend on a human tester. |

Use the [PR record](GIT_WORKFLOW.md#4-record-evidence-and-review) to document actual contributions, including review-only work.

## Release checklist

- Open **Review shifts** in the workbook. The schedule is proposed. Use the original course weeks for planning and Git for historical authorship. Each member enters their actual time, contribution, AI assistance, evidence link and review conclusion.
- In **Acceptance**, use Pass only after observing the expected behavior. For failures include the steps, actual outcome, issue link and rerun on the corrected commit. Record the tester and environment.
- In **Food checks** and **Exercise checks**, record source, serving or movement, reviewer, date and findings. Check the original link before claiming a video works.
- Capture the independent PR review and CI result on the final SHA. Tá Anh records a release decision with Hưng. Record the acceptance result separately from the Git merge.

## Demo accounts and data

You can use a new Member account immediately. To try account administration or use prefilled measurements, open a second PowerShell terminal in the same repository folder. If you set `$env:POSTGRES_BIN` for a custom installation, set it again in this terminal before running the commands. The same applies when you start a new terminal for tests.

```powershell
.\.venv\Scripts\python.exe manage.py seed-demo
.\.venv\Scripts\python.exe manage.py create-admin
```

| Local fixture | Email | Password | On a fresh database |
| --- | --- | --- | --- |
| Member | `member@example.com` | `Member123!` | Three measurements at 175 cm, weighing 70, 71 and 72 kg |
| Demo Member | `demo@example.com` | `Demo123!` | `seed-demo` sets the migration account’s placeholder password. This account owns any measurements carried over from the earlier schema. |
| Admin | `admin@example.com` | `Admin123!` | Open **Admin console** from the account area. |

These are local fixtures. `seed-demo` sets the demo placeholder and creates sample measurements only for an empty fixture history. `create-admin` reports a locked or non-Admin account at the sample address. It never changes that account’s role or password. Each machine stores its own `fitness_demo` database on `127.0.0.1:55432`. [Food data guide](data_sources_and_collection_guide.md)

The launcher and `seed-demo` populate an empty exercise catalog. On later starts they fill missing media links and preserve renamed exercises. For an incomplete catalog, `.\.venv\Scripts\python.exe manage.py seed-demo --fill-missing-exercises` adds missing entries by original name, which can restore a renamed sample under its old name. External pictures and videos require internet access. Exercise instructions are available locally.

Stop the web server with `Ctrl+C` in the launching terminal. To stop the project’s PostgreSQL instance as well, run `.\.venv\Scripts\python.exe manage.py stop-db`.

For a populated demo, keep the local server running and run this optional command in a second terminal.

```powershell
.\.venv\Scripts\python.exe scripts\create_showcase.py
```

Each run creates **one new fictional Member** and prints its login details. Save them locally. The script uses the running API for a 22-year-old example, seven consecutive readings, a Maintenance plan and a vegetarian menu. It records the first session and breakfast. All entries use the actual server time. No existing account is updated. See [meal illustrations and photo sources](data_sources_and_collection_guide.md#images-and-videos).

## Local backup and recovery

Run these commands in the project folder. The first prints the backup filename. Replace the example filename in the second command with the name printed for your trusted local backup.

```powershell
.\.venv\Scripts\python.exe manage.py backup
.\.venv\Scripts\python.exe manage.py restore-copy --file fitness_demo_example.dump
```

The project uses PostgreSQL tools from the configured bin directory. Keep database dumps private under `.local/backups`. A restore creates a new `fitness_restore_...` database and displays its name. Inspect the copy before deciding how to recover data. The app keeps using `fitness_demo`.
