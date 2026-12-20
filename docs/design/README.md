# System design

[User journey](#user-journey) · [Architecture](#architecture) · [Entity model and ERD](../../specs/entities/README.md) · [Migrations](#migration-checkpoints) · [Completion](#completion) · [API reference](#api-reference) · [Swagger example](#follow-one-request-in-swagger)

## User journey

Members and Admins start on **Today**. Follow either column first. The two paths meet when the app checks the day's goals. Only Admins can switch to the console.

![Meals and workouts on a training day or rest day, with the conditions for starting the next demo day](diagrams/journey.png)

[Mermaid source](diagrams/journey.mmd) · Use the PNG figures for presentations. The editable Mermaid files show the same relationships with automatic layouts.

## Architecture

![React calls a single modular FastAPI server backed by PostgreSQL](diagrams/architecture.png)

[Mermaid source](diagrams/architecture.mmd) · [Project layout](../../README.md#repository-layout)

| Layer | Responsibility | Where to start |
| --- | --- | --- |
| React and Vite | Render screens, keep a session per tab and refresh the plan after a write. | [Screens](../../apps/web/src/features) · [API client](../../apps/web/src/shared/api.js) |
| FastAPI and Pydantic | Validate input and resolve identity. Accounts, health, workouts and nutrition run in one process. | [Router registration](../../apps/api/main.py) · [Permissions](../../apps/api/core/dependencies.py) |
| SQLAlchemy and PostgreSQL | Enforce relationships and commit related writes together. Alembic upgrades each machine’s database. | [Models](../../apps/api/core/models.py) · [Revisions](../../apps/api/migrations/versions) |

A single API lets meals and workouts use one transaction for daily progress. It also keeps deployment manageable on a classroom laptop. Each installation has its own records. Separate computers share seed files through Git and have no automatic data synchronization.

**Read one record through the layers.** [Log measurement](../../apps/web/src/features/health/LogMeasurement.jsx) submits weight and height. The [route](../../apps/api/health/measurements.py) takes the owner from the session and returns BMI. The [estimate](../../apps/api/health/estimates.py) uses the latest measurement and current profile. Changing activity level can change TDEE without rewriting any measurement.

## Migration checkpoints

[002](../../apps/api/migrations/versions/002_auth_and_ownership.py) assigned early sample records to the demo account. [Ownership and media](../../apps/api/migrations/versions/d4e5f6a7b8c9_restore_ownership_and_plan_media.py) restored mandatory measurement ownership. [Plan explanations](../../apps/api/migrations/versions/e5f6a7b8c9d0_store_plan_explanation.py) preserve the rule for new workouts. [Meals](../../apps/api/migrations/versions/f6a7b8c9d0e1_add_daily_meal_plans_and_activity.py) added menu history. [Account routine](../../apps/api/migrations/versions/a70c21b6e439_account_routine.py) reconstructs full days from prior logs. Back up before an upgrade and check ownership and counts afterwards.

## Completion

Read the sequence diagram from top to bottom. Each column represents a participant. Solid arrows show actions and dashed arrows show results. Here, a Member has logged breakfast, lunch and a workout. Dinner is the last goal of this training day.

![React sends the meal to FastAPI. The first save advances the day. A second click returns the existing log.](diagrams/completion.png)

[Mermaid source](diagrams/completion.mmd) · [Meal endpoint](../../apps/api/nutrition/meals.py) · [Daily goals](../../apps/api/routine.py) · [Simultaneous final meal test](../../apps/api/tests/test_meals.py#L286)

- **Was the meal saved?** `201` means a new log was created. A retry returns `200` with the original date, even if the day has advanced. The streak stays unchanged on retry.
- **Did the day advance?** Check `day_advanced`. When true, the log belongs to the previous day (`activity_date`) and the UI reloads the new demo day (`as_of`).

See [meal completion](../../specs/003-meals-daily-goals/plan.md#dependencies-and-decisions) and [workout completion](../../specs/002-workout/plan.md) for the rules. Workout retries require an active plan.

## API reference

Each route below starts with `/api`. Only registration, login and food browsing are public. Other requests use `Authorization: Bearer <token>`. Admins also have personal records. They cannot read someone else's private plans.

| Access | Method and path | Expected behavior |
| --- | --- | --- |
| Public | `POST /auth/register` | 201 creates a Member. Use a valid email and 8–128 password characters without NUL. 409 for a duplicate normalized email. |
| Public | `POST /auth/login` | 200 returns a token, user and expiry. 401 for invalid credentials, 403 for a locked account. |
| Account | `GET /auth/me`, `POST /auth/logout` | Read the current identity or revoke only this session (204). |
| Account | `GET /profile`, `PUT /profile` | Read or save age, sex for the equation and activity level. A rejected edit preserves saved values. |
| Account | `GET /measurements`, `POST /measurements` | List newest first (default 30, maximum 100) or append a reading (201). |
| Account | `GET /health/estimate` | 200 even for unavailable TDEE. Check `measurement_id`, `tdee_missing_fields` and `tdee`. |
| Admin | `GET /admin/users`, `POST /admin/users/{user_id}/lock`, `POST /admin/users/{user_id}/unlock` | List accounts, revoke sessions on lock or allow fresh login. Self-lock returns 403. |
| Account | `GET /exercise-categories`, `GET /exercises` | Active categories and approved exercises. Goal filtering precedes the limit. |
| Admin | `POST /admin/exercise-categories`, `PUT /admin/exercise-categories/{category_id}`, `DELETE /admin/exercise-categories/{category_id}` | Create, edit or archive. Active exercises block category archival. |
| Admin | `GET /admin/exercises`, `POST /admin/exercises`, `PUT /admin/exercises/{exercise_id}`, `DELETE /admin/exercises/{exercise_id}`, `POST /admin/exercises/import` | List, create, update, archive or import. Import reports created and skipped entries. |
| Account | `POST /workout-plans`, `GET /workout-plans/current`, `GET /workout-plans/{plan_id}` | Create with `{"goal":"maintenance"}` or read a saved plan. Insufficient exercises return 422. |
| Account | `POST /workout-sessions/{session_id}/complete` | 201 for a new log, 200 on an eligible retry, 409 for a replaced plan or blocked session. |
| Public | `GET /foods` | Search active foods. Filter by slot, price, tag or `is_meal`. Use `offset` and `limit` (default 100, maximum 200). |
| Admin | `POST /foods`, `PUT /foods/{food_id}`, `DELETE /foods/{food_id}` | Create (201), edit (200) or archive (204). Duplicate names return 409. |
| Account | `POST /meal-plans` | Try `{"budget_vnd":150000,"preference":"vegetarian"}`. 201 saves a menu, 200 with `no_match` preserves it, 409 blocks replacement after any meal log, 422 indicates invalid or missing inputs. |
| Account | `GET /meal-plans`, `GET /meal-plans/{plan_id}` | Read the ten latest plans, use `before_id` for earlier results or request one by ID. |
| Account | `POST /meal-plan-items/{item_id}/complete` | 201 for a new log, 200 for a retry. 404 for an unknown or unowned item, 409 for an unlogged item on an outdated menu, 503 if the save fails. |
| Account | `GET /streak` | Compare `real_date` and `as_of`. Check day type, meal count, workout completion and current streak. |

Protected requests use 401 for missing or invalid sessions and 403 for insufficient role. A missing or inaccessible personal plan returns 404. Inspect `detail` on errors. The API omits rejected credential values from registration and login validation messages.

## Follow one request in Swagger

1. Start the app and open [Swagger UI](http://127.0.0.1:8013/docs). Use a fictional Member you created for the demo.
2. Expand `POST /api/auth/login` and use **Try it out** to sign in as that Member. Copy the returned `token` into Swagger’s **Authorize** dialog for HTTPBearer. Keep the token private. Swagger has its own authorization state.
3. Expand `GET /api/measurements`, choose **Try it out**, then **Execute**. The **Server response** shows the actual HTTP status and rows for your Member. Compare the latest row with **Progress → Measurement history**.
4. In the same tab, try `POST /api/measurements` with `{"weight_kg":70,"height_cm":175}`. Expect 201 and BMI 22.86. Repeat with height 0. Expect 422 and no extra row when listing measurements. [Calculation examples](../testing/TRACEABILITY.md#calculation-examples)

The generated [OpenAPI schema](http://127.0.0.1:8013/openapi.json) lists declared responses. Some runtime errors above are documented only in this guide. For example, Swagger lists `200` and `422` for login, while the route can also return `401` or `403`. An authorized logout returns `204` with an empty body.
