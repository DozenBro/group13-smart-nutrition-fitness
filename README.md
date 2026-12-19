# Smart Nutrition & Fitness

[![Build and test](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/workflows/ci.yml/badge.svg)](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/workflows/ci.yml)

Group 13’s Software Engineering project. A Member can record weight and height, see a BMI and estimated daily energy expenditure (TDEE), and follow their measurements on a chart. An Admin can list, lock, and unlock accounts. The Workout planner creates a schedule from an imported exercise catalog and records completion. The Meal planner selects three daily portions using the current TDEE, dietary preference and VND budget. Meals and workouts share an activity streak.

For the project brief and work to assign, see the [original course description](<docs/Project Description.docx>), [problem and scope](docs/PROJECT_SPEC.md#problem-statement), and [decisions and checks for each member](docs/PROJECT_SPEC.md#what-each-member-can-take-next).

| I want to… | Where to start |
| --- | --- |
| Run the app on my machine | [Installation](#installation) and [Running the application](#running-the-application) |
| Try Sprint 1 and explain what I see | [Member and Admin walkthrough](docs/testing/SPRINT_1_TEST_PLAN.md#member-walkthrough) |
| Pick up my task | [Sprint 1 assignments](docs/sprints/SPRINT_1.md#tasks-and-assignments) and [team Git workflow](docs/GIT_WORKFLOW.md) |
| See what works and what needs fixing | [Implementation status and known defects](docs/PROJECT_STATUS.md) |

## Course submission

[PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20) contains the integrated course build. The application snapshot is `a9d2a5f`. Use the PR head for the latest supporting files. Record the exact SHA you test.

| For | Open |
| --- | --- |
| Presenters | [Eight-minute demo and retrospective](docs/DEMO.md) and [Word report](docs/PROJECT_REPORT.docx) |
| Reviewers | [Story-to-test matrix](docs/testing/TRACEABILITY.md) and [plan with acceptance and source checks](docs/GROUP_13_PLAN.xlsx) |
| Design | [Architecture](docs/design/architecture.png), [full ERD](docs/design/schema.png), [completion sequence](docs/design/completion.png) and [navigation](docs/design/journey.png) |
| Offline rehearsal | After cloning, open [walkthrough.html](docs/testing/walkthrough.html) locally. The 15 captured states use fictional accounts. |

## Repository layout

Run commands from the repository root. Use `START.cmd` to launch the demo and `manage.py` for tests, database tasks and fixtures.

| Where to look | What belongs here |
| --- | --- |
| [apps/api](apps/api) | FastAPI. [main.py](apps/api/main.py) registers routes. Each feature owns its handlers and rules. [core](apps/api/core) contains the database, models and access checks. [routine.py](apps/api/routine.py) coordinates meals and workouts. |
| [apps/web/src](apps/web/src) | React. [main.jsx](apps/web/src/main.jsx) connects screens. [features](apps/web/src/features) groups screens by task. [shared](apps/web/src/shared) holds the API client, reusable UI and helpers. |
| [API tests](apps/api/tests) · [Web tests](apps/web/tests) | Each app keeps its own tests and dependency files. Database revisions live in [API migrations](apps/api/migrations). |
| [data](data) · [scripts](scripts) | Shared catalog sources, import tools and the demo account generator. PostgreSQL stores runtime data separately in the private `.local` directory. |
| [docs](docs) | Project scope, sprint assignments, design and evidence. |

For a meal change, start in [MealsView](apps/web/src/features/nutrition/MealsView.jsx), follow the request to [meal routes](apps/api/nutrition/meals.py), then check [menu selection](apps/api/nutrition/planner.py) and [tests](apps/api/tests/test_meals.py).

## Installation

These commands use Windows PowerShell. Install Git, Python 3.14, Node.js 24 with npm, and PostgreSQL 18 with `initdb` and `pg_ctl`. If you already have the repository, open the folder containing `manage.py` and skip the clone.

```powershell
git clone https://github.com/DozenBro/group13-smart-nutrition-fitness.git
cd group13-smart-nutrition-fitness
```

Install the Python packages and build the interface from the repository root. If you already have a `.venv`, skip the first line. After switching from the earlier folder layout, run both npm commands to set up `apps/web`.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r apps/api/requirements.txt
npm.cmd --prefix apps/web ci
npm.cmd --prefix apps/web run build
```

## Running the application

Enter this command in the folder containing `START.cmd`.

```powershell
.\START.cmd
```

Leave this terminal open and **open [the application](http://127.0.0.1:8013) in your browser**. The first screen offers **Log in** and **Register**. For a fresh account, select **Register**, submit the form, then log in. The launcher prints the address and keeps serving requests in that terminal. If PowerShell asks for `FilePath:`, press `Ctrl+C` and type `.\START.cmd` including the dot and backslash.

The launcher runs `.\.venv\Scripts\python.exe manage.py run`. It prepares PostgreSQL under `.local/postgres`, applies migrations and starts FastAPI. On an existing checkout, rebuild the frontend before restarting the server to load UI changes. [Swagger UI](http://127.0.0.1:8013/docs)

| If you see… | What to do |
| --- | --- |
| A message asking you to build the frontend | Run the two `npm.cmd` commands under Installation, then launch again. |
| A message asking for PostgreSQL | Point `$env:POSTGRES_BIN` to the directory containing `pg_ctl.exe`, for example `C:\Program Files\PostgreSQL\18\bin`. Run the launcher in the same terminal. |
| The setup prompt on **Today** | Add a measurement. Complete **Health profile** to enable the TDEE estimate. The walkthrough includes two records and their expected results. |

### Demo accounts and data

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

These are local fixtures. `seed-demo` sets the demo placeholder and creates sample measurements only for an empty fixture history. `create-admin` reports a locked or non-Admin account at the sample address. It never changes that account’s role or password. Each machine stores its own `fitness_demo` database on `127.0.0.1:55432`. [Food data guide](docs/data_sources_and_collection_guide.md)

The launcher and `seed-demo` populate an empty exercise catalog. On later starts they fill missing media links and preserve renamed exercises. For an incomplete catalog, `.\.venv\Scripts\python.exe manage.py seed-demo --fill-missing-exercises` adds missing entries by original name, which can restore a renamed sample under its old name. External pictures and videos require internet access. Exercise instructions are available locally.

Stop the web server with `Ctrl+C` in the launching terminal. To stop the project’s PostgreSQL instance as well, run `.\.venv\Scripts\python.exe manage.py stop-db`.

### Walk through the redesigned app

**Today** opens after login. On a phone, use the top-right avatar for **Health profile**, **Admin console** (Admin only) and **Log out**. **Member view** returns to personal plans.

| Screen | What to try |
| --- | --- |
| Today | Log weight, inspect the next unfinished session and complete a meal. Logged calories count only completed items in the current menu. Find older menus in Meals. |
| Workouts | Choose a goal, open an exercise guide and switch days. **Change goal** replaces the active plan only on submission. The plan follows a template and does not adapt to age or health history. |
| Meals | Browse **Food catalog** or generate three meals. **Preferences** allows replacement with zero or three meals logged. |
| Progress | Choose **Log measurement**, switch the chart between weight and BMI, and expand **Calculation details** for TDEE to two decimals. |

For a populated demo, keep the local server running and run this optional command in a second terminal.

```powershell
.\.venv\Scripts\python.exe scripts\create_showcase.py
```

Each run creates **one new fictional Member** and prints its login details. Save them locally. The script uses the running API for a 22-year-old example, seven consecutive readings, a Maintenance plan and a vegetarian menu. It records the first session and breakfast. All entries use the actual server time. No existing account is updated. Twelve bundled meal combinations have local illustrations. Other photos and embedded videos can require internet access.

## Tech stack

| Layer | Tools |
| --- | --- |
| Interface | React, Vite, JavaScript, CSS, Lucide and locally bundled Plus Jakarta Sans |
| API and storage | FastAPI, Pydantic, SQLAlchemy, PostgreSQL and Alembic migrations |
| Login | Bearer sessions, SHA-256 token digests and Passlib bcrypt_sha256 for new passwords. Existing bcrypt accounts are supported. |
| Checks | pytest, FastAPI TestClient and GitHub Actions |

Accounts, profiles, health records and workouts use the same Bearer sessions. Each tab keeps its own login through refresh. Open a new tab from the address bar to sign in separately as Admin. Everyone can browse Foods. Only Admins can add, edit or archive a food. [Module status](docs/PROJECT_STATUS.md)

## How one measurement reaches the screen

1. **Save measurement** sends weight in kg and height in cm to `POST /api/measurements`. React sends the signed-in Member’s token. [Form](apps/web/src/features/health/LogMeasurement.jsx) · [API client](apps/web/src/shared/api.js)
2. FastAPI validates the values, identifies the Member from the session, and stores the measurement with its owner and timestamp in PostgreSQL. It returns the saved row and BMI. [Measurement routes](apps/api/health/measurements.py) · [Models](apps/api/core/models.py)
3. Progress also asks `GET /api/health/estimate` for the latest measurement and current profile. For the course example of 70 kg, 175 cm, age 25, male and moderately active, the displayed results are **BMI 22.86** and **estimated TDEE 2,594 kcal/day** (2594.31 under **Calculation details**). The table shows newest first. The chart reads oldest to newest. [Estimate route](apps/api/health/estimates.py) · [Formulas](apps/api/health/calculations.py) · [API contract](docs/design/SPRINT_1_API.md)

## Demo days and streaks

This local build uses a separate demo calendar per account. **Training** days require one workout and three meals. **Rest** days require only the meals. Day 1 is a training day. The two alternate across week boundaries. Replacing a workout plan keeps the current day and its workout limit.

The last required action immediately earns one streak day, starts the next day and clears the active menu. Use **Meals → Generate plan** for the new day. The server excludes the previous day’s latest three dishes. If you log all three meals before training, replacing the menu restarts meal progress. History stays available.

The demo date is the later of the current Vietnam date and the day after the latest completed day. A full missed day breaks the streak. Authentication and measurement timestamps still use real time. Restart the backend with `.\START.cmd` after upgrading so the [account migration](apps/api/migrations/versions/a70c21b6e439_account_routine.py) runs. Older partial days no longer earn streak credit.

## Try the meal planner

After saving a profile and measurement, open **Meals**. For a fictional Member aged 25, male, moderately active, 70 kg and 175 cm, try **Vegetarian** with **150000 VND**. A fresh catalog returns three meals for 135,000 VND. Before completing a meal, try **1 VND** under **Preferences**. The previous plan stays saved. Finish one meal to check the partial-plan lock.

Only the current demo day’s latest plan accepts new completions. Review the [Sprint 3 walkthrough](docs/sprints/SPRINT_3.md#demo-walkthrough) and [food data assumptions](docs/data_sources_and_collection_guide.md) before the demo.

## Local backup and recovery

Run these commands in the project folder. The first prints the backup filename. Replace the example filename in the second command with the name printed for your trusted local backup.

```powershell
.\.venv\Scripts\python.exe manage.py backup
.\.venv\Scripts\python.exe manage.py restore-copy --file fitness_demo_example.dump
```

The project uses PostgreSQL tools from the configured bin directory. Keep database dumps private under `.local/backups`. A restore creates a new `fitness_restore_...` database and displays its name. Inspect the copy before deciding how to recover data. The app keeps using `fitness_demo`.

## Development and testing

| Task | Command from the repository root |
| --- | --- |
| Edit React with live updates | Keep FastAPI running. In a second terminal run `npm.cmd --prefix apps/web run dev` and open the URL Vite prints. Vite proxies `/api` to FastAPI. |
| Refresh the built interface on port 8013 | `npm.cmd --prefix apps/web run build` |
| Check menu replacement, session eligibility, calories and dates | `npm.cmd --prefix apps/web test` |
| Run backend tests on `fitness_test` | `.\.venv\Scripts\python.exe manage.py test` |
| Check the user journey | Follow the [Sprint 1 test plan](docs/testing/SPRINT_1_TEST_PLAN.md) and record the commit and actual results. |

On Linux and macOS the launcher checks `PATH` and `POSTGRES_BIN` for PostgreSQL tools. With the Python environment active, the equivalent commands are `python manage.py run` and `python manage.py test`. The walkthrough linked here was run on Windows.

Run the full suite through `manage.py test`. It selects `fitness_test` and applies migrations. A shared pytest guard checks the target before any module can clear test data. [Database guard](apps/api/tests/conftest.py)

## Project documents

| Question | Reference |
| --- | --- |
| Who owns each module, and when is a story Done? | [Main specification, roles and decisions](docs/PROJECT_SPEC.md) |
| What is each sprint delivering? | [Sprint 1 · Accounts and health](docs/sprints/SPRINT_1.md) · [Sprint 2 · Workouts](docs/sprints/SPRINT_2.md) · [Sprint 3 · Meals and release](docs/sprints/SPRINT_3.md) |
| Which tables and API calls support Sprint 1? | [Entity relationship diagram](docs/design/SPRINT_1_ERD.md) · [API contract](docs/design/SPRINT_1_API.md) |
| Which features still have limitations? | [Current evidence, defects and owners](docs/PROJECT_STATUS.md) |
