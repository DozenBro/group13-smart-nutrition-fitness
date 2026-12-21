# Smart Nutrition & Fitness

A local web app for tracking body measurements, planning workouts and building Vietnamese menus around a daily budget.

## Features

- Track weight and BMI over time and estimate daily energy needs from your health profile.
- Generate a workout schedule by goal and follow exercise guides with photos and videos.
- Plan three meals within your budget, choose vegetarian options and track calories as you eat.
- Build a streak by logging three meals and completing the workout on training days. Rest days only require meals.
- Manage accounts, exercises and foods through the admin console.

## Installation

For Windows PowerShell, install Git, Python 3.14, Node.js 24 with npm and PostgreSQL 18.

```powershell
git clone https://github.com/DozenBro/group13-smart-nutrition-fitness.git
cd group13-smart-nutrition-fitness
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r apps/api/requirements.txt
npm.cmd --prefix apps/web ci
npm.cmd --prefix apps/web run build
```

## Running the application

From the repository root, run the launcher and leave the terminal open.

```powershell
.\START.cmd
```

Open [the app](http://127.0.0.1:8013) or [the API documentation](http://127.0.0.1:8013/docs). Register an account, complete **Health profile** and log a measurement to enable meal planning.

The launcher sets up PostgreSQL in `.local/`, applies migrations and loads the catalogs. If it cannot find PostgreSQL, set `$env:POSTGRES_BIN` to the folder containing `pg_ctl.exe` in the same terminal.

## Development and testing

For live UI updates, keep the API running and start Vite in a second terminal with `npm.cmd --prefix apps/web run dev`. Rebuild with `npm.cmd --prefix apps/web run build` to serve frontend changes on port 8013.

```powershell
.\.venv\Scripts\python.exe manage.py test
npm.cmd --prefix apps/web test
```

The backend test command uses a separate `fitness_test` database. Local accounts and history stay in `fitness_demo`.

## Repository layout

- [apps/api](apps/api) — FastAPI, SQLAlchemy, Alembic migrations and backend tests
- [apps/web](apps/web) — React, Vite and frontend tests
- [data](data) and [scripts](scripts) — food and exercise catalogs, imports and sample data
- [specs](specs/README.md) and [docs](docs) — requirements, architecture and operating guides

[Architecture](docs/design/README.md) · [Demo guide](docs/demo/DEMO.md) · [Contributing](docs/GIT_WORKFLOW.md)
