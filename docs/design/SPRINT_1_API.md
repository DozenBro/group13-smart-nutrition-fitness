# Sprint 1 API Contract

**Sprint 1 · S1-04, S1-06 and S1-09 · Includes local regression fixes after PR #19**

[OpenAPI (Swagger UI)](http://127.0.0.1:8013/docs) when the backend is running · [Sprint 1 requirements](../sprints/SPRINT_1.md) · [Detailed ERD](SPRINT_1_ERD.md)

This document records the request/response contract for the account, profile, measurement, TDEE estimate, and admin account-management endpoints implemented in S1-04, S1-06, and S1-09. It supplements the food groundwork described in [PROJECT_STATUS.md](../PROJECT_STATUS.md). Fictional examples; no real user data.

## Implementation and Acceptance Status

To trace a working example, save a measurement with `POST /api/measurements`, read the recent rows with `GET /api/measurements`, then read the latest BMI/TDEE with `GET /api/health/estimate`. The dashboard displays the returned values. [Member walkthrough](../testing/SPRINT_1_TEST_PLAN.md#member-walkthrough) · [Known deviations](../PROJECT_STATUS.md)

## Follow one request in Swagger

1. Start the app and open [Swagger UI](http://127.0.0.1:8013/docs). Use a fictional Member you created for the demo.
2. Expand `POST /api/auth/login` and use **Try it out** to sign in as that Member. Copy the returned `token` into Swagger’s **Authorize** dialog for HTTPBearer. Keep the token private. Swagger has its own authorization state.
3. Expand `GET /api/measurements`, choose **Try it out**, then **Execute**. The **Server response** shows the actual HTTP status and rows for your Member. Compare the latest row with **Progress → Measurement history**.

The generated [OpenAPI schema](http://127.0.0.1:8013/openapi.json) lists declared responses. Some runtime errors below are documented only in this guide. For example, Swagger lists `200` and `422` for login, while the route can also return `401` or `403`. An authorized logout returns `204` with an empty body.

## Conventions

- **Content type:** `application/json` for all request and response bodies.
- **Authentication:** `Authorization: Bearer <token>` header on protected endpoints. The token is returned once by `POST /api/auth/login` and is never recoverable from the server.
- **Session lifetime:** 7 days from login. Expired sessions are rejected with `401`.
- **Error shape** — Handled failures use `{"detail": "<message>"}`. Input validation returns an array in `detail`. Login and registration return only `loc`, `type` and `msg` for each validation error.
- **Status codes** — `401` for a missing, invalid, expired or revoked session. `403` for a locked login, a Member calling an Admin endpoint or an Admin attempting to lock their own account. `404` for a missing resource, `409` for a conflict and `422` for invalid input.
- **Email normalization:** emails are lowercased and stripped before storage and lookup. `Alice@Example.COM` and `alice@example.com` are the same account.

## `POST /api/auth/register` — public

Creates a Member account. Does not create a session; the client must call `POST /api/auth/login` afterward.

**Request:**
```json
{ "email": "alice@example.com", "password": "AlicePass123!" }
```

| Field | Type | Rules |
| --- | --- | --- |
| `email` | string | Valid email; normalized (lowercase + strip) before storage |
| `password` | string | 8–128 characters, excluding the null character |

Extra fields are rejected (`extra='forbid'`). In particular, `role` and `user_id` cannot be supplied by the client — this satisfies US-A01 AC4.

**Responses:**


- `201` — created:
  ```json
  { "id": 42, "email": "alice@example.com", "role": "member", "is_locked": false, "created_at": "2026-11-21T09:00:00Z" }
  ```
- `409` — email already registered (after normalization):
  ```json
  { "detail": "An account with this email already exists." }
  ```
- `422` — invalid email format, short password, or extra fields.

New accounts use Passlib `bcrypt_sha256`. Existing bcrypt hashes remain usable with their original 72-byte limit. Login and registration responses omit passwords and hashes, including on validation failure. [Regression tests](../../apps/api/tests/test_auth.py)

## `POST /api/auth/login` — public

**Request:**
```json
{ "email": "alice@example.com", "password": "AlicePass123!" }
```

**Responses:**

- `200` — success:
  ```json
  {
    "token": "n3Xk9...",
    "expires_at": "2026-11-28T09:00:00Z",
    "user": { "id": 42, "email": "alice@example.com", "role": "member", "is_locked": false, "created_at": "2026-11-21T09:00:00Z" }
  }
  ```
- `401` — wrong email **or** wrong password, same message for both (per US-A02 AC2):
  ```json
  { "detail": "Invalid credentials." }
  ```
- `403` — account is locked (US-AD01 AC3):
  ```json
  { "detail": "Account is locked." }
  ```

The login response returns the raw token once. PostgreSQL stores `sha256(token)` in `sessions.token_hash`. A Member can have multiple sessions, and normal logout revokes the current session. [Session table](SPRINT_1_ERD.md#sessions)

## `POST /api/auth/logout` — requires auth

**Headers:** `Authorization: Bearer <token>`

**Responses:**

- `204` — current session revoked (`sessions.revoked_at` set). Other sessions for the same user remain valid.
- `401` — missing, invalid, expired, or already-revoked token.

After a confirmed `204` the server has revoked the session. If the network interrupts logout, the tab clears its token and warns that the server could not confirm revocation.

## `GET /api/auth/me` — requires auth

**Headers:** `Authorization: Bearer <token>`

**Response `200`:**
```json
{ "id": 42, "email": "alice@example.com", "role": "member", "is_locked": false, "created_at": "2026-11-21T09:00:00Z" }
```

**Responses on failure:** `401` with `{"detail": "Invalid or expired session."}` for any of: missing token, unknown token hash, revoked session, expired session, or a locked account whose session somehow survives revocation. A locked account is treated as unauthenticated rather than returning `403`, because a locked user's sessions should already have been revoked by S1-09; revealing "account exists but is locked" to a stale-token holder is less safe than treating it as unauthenticated.

Each browser tab stores its session in `sessionStorage`. On refresh the app validates the token through this endpoint. A 401 clears that session. A temporary failure offers Retry. The first tab opened after upgrading can import a previous shared token once.

## `GET /api/profile` — requires auth

**Headers:** `Authorization: Bearer <token>`

**Response `200`** (profile set):
```json
{
  "user_id": 42,
  "age_years": 25,
  "sex_for_equation": "male",
  "activity_level": "moderately_active",
  "updated_at": "2026-11-21T09:05:00Z"
}
```

**Response `200`** (profile not yet set):
```json
{ "user_id": 42, "age_years": null, "sex_for_equation": null, "activity_level": null, "updated_at": null }
```

A successful `200` with null fields represents an empty profile. A failed read shows a retry action.

The `user_id` is always the authenticated user's ID. The client cannot request another user's profile — there is no ID in the path (US-H01 AC4).

## `PUT /api/profile` — requires auth

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{ "age_years": 25, "sex_for_equation": "male", "activity_level": "moderately_active" }
```

| Field | Type | Rules |
| --- | --- | --- |
| `age_years` | integer | 19–78 inclusive |
| `sex_for_equation` | string | `"male"` or `"female"` |
| `activity_level` | string | one of `"sedentary"`, `"lightly_active"`, `"moderately_active"`, `"active"`, `"very_active"` |

All three fields are required together. Partial updates are not supported, because a partial profile cannot compute TDEE — there is no useful intermediate state. If Bảo later wants partial saves for UX reasons (save age first, return to fill the rest), that's a contract change for a follow-up.

**Responses:**

- `200` — updated; returns the same shape as `GET /api/profile` with `updated_at` refreshed.
- `422` — any field out of range, unknown code, or extra fields. **The stored profile is unchanged** (US-H01 AC3): the route only commits after validation succeeds.
- `401` — no/invalid session.

The database CHECK constraints from the S1-03 migration enforce the same limits at the DB level (defense in depth); the Pydantic validation is the primary gate and the source of the `422`.

## `GET /api/measurements` — requires auth

**Headers:** `Authorization: Bearer <token>`

Returns the authenticated user's measurements, newest first.

**Query:** `limit` from 1 to 100, default 30.

**Response `200`:**
```json
[
  { "id": 42, "weight_kg": 70.0, "height_cm": 175.0, "bmi": 22.86, "created_at": "2026-11-21T09:10:00Z" }
]
```

`bmi` is computed per row. The response never contains a stored TDEE — see `GET /api/health/estimate` for the current estimate.

**Responses on failure:** `401` (no/invalid/expired/revoked token) or `422` (`limit` out of range).

## `POST /api/measurements` — requires auth

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{ "weight_kg": 70, "height_cm": 175 }
```

Extra fields are rejected (`extra='forbid'`); in particular, `user_id` cannot be supplied by the client — ownership comes from the token.

**Response `201`:**
```json
{ "id": 42, "weight_kg": 70.0, "height_cm": 175.0, "bmi": 22.86, "created_at": "2026-11-21T09:10:00Z" }
```

**Responses on failure:** `401` (no/invalid token) or `422` (out-of-range weight/height).

## `GET /api/health/estimate` — requires auth

**Headers:** `Authorization: Bearer <token>`

Returns the authenticated Member’s estimate using their **latest saved measurement** and **current profile**. Changing the profile can therefore change the estimate for the same measurement. [Measurement table](SPRINT_1_ERD.md#measurements)

**Response `200`** (profile complete):
```json
{
  "bmi": 22.86,
  "tdee": 2594.31,
  "tdee_missing_fields": [],
  "measurement_id": 42,
  "measurement_created_at": "2026-11-21T09:10:00Z",
  "profile_complete": true
}
```

**Response `200`** (profile incomplete):
```json
{
  "bmi": 22.86,
  "tdee": null,
  "tdee_missing_fields": ["age_years", "sex_for_equation", "activity_level"],
  "measurement_id": 42,
  "measurement_created_at": "2026-11-21T09:10:00Z",
  "profile_complete": false
}
```

**Response `200`** (no measurement yet). This branch returns `profile_complete: false` before looking up the profile, even if a profile has been saved. Use `measurement_id` for the first-measurement prompt and `GET /api/profile` to check the saved profile itself.
```json
{
  "bmi": null,
  "tdee": null,
  "tdee_missing_fields": [],
  "measurement_id": null,
  "measurement_created_at": null,
  "profile_complete": false
}
```

| Response | Dashboard behavior |
| --- | --- |
| `measurement_id` is null | Prompt for the first measurement. |
| Measurement exists and `tdee_missing_fields` contains names | Display BMI, explain which profile fields to complete, and link to **Health profile**. |
| `tdee` has a value | Display the estimate with kcal/day. |
| `profile_complete` is true and `tdee` is null | Resting energy is non-positive. Keep BMI and history visible and prompt the Member to check their values. |

The endpoint returns `200` for all four outcomes. [Calculation examples](../testing/SPRINT_1_TEST_PLAN.md#calculation-examples)

An invalid or expired session returns `401`. A database failure can return `503`.

## `GET /api/admin/users` — requires auth + admin role

**Headers:** `Authorization: Bearer <token>`

Returns all accounts, ordered by `id` ascending.

**Response `200`:**
```json
[
  { "id": 1, "email": "admin@example.com", "role": "admin", "is_locked": false, "created_at": "2026-11-21T09:00:00Z" },
  { "id": 2, "email": "member@example.com", "role": "member", "is_locked": false, "created_at": "2026-11-21T09:05:00Z" }
]
```

The user object has the same shape as `GET /api/auth/me`: `id`, `email`, `role`, `is_locked`, `created_at`. Password hashes are never returned (US-AD01 AC5).

**Responses on failure:** `401` (no/invalid token) or `403` (authenticated as member, not admin).

## `POST /api/admin/users/{user_id}/lock` — requires auth + admin role

**Headers:** `Authorization: Bearer <token>`

The login and lock operations serialize on the target user row. A lock sets `is_locked` and revokes sessions in one transaction. An Admin attempting to lock their own account receives `403`.

**Response `200`:**
```json
{ "id": 2, "email": "member@example.com", "role": "member", "is_locked": true, "created_at": "2026-11-21T09:05:00Z" }
```

**Responses on failure:**
- `401` — no/invalid token
- `403` — the caller is a Member or the Admin is trying to lock their own account
- `404` — user ID does not exist

Once locked:
- The user cannot log in — `POST /api/auth/login` returns `403` with `{"detail": "Account is locked."}`
- Existing tokens remain revoked after unlocking. Protected Workout routes use the same session checks.

## `POST /api/admin/users/{user_id}/unlock` — requires auth + admin role

**Headers:** `Authorization: Bearer <token>`

Clears `users.is_locked`. Sessions already revoked during a lock retain their revocation timestamp. In the normal sequential flow the Member logs in again to obtain a new session. [Session table](SPRINT_1_ERD.md#sessions)

Prior measurements, profile, and session history are preserved.

**Response `200`:**
```json
{ "id": 2, "email": "member@example.com", "role": "member", "is_locked": false, "created_at": "2026-11-21T09:05:00Z" }
```

**Responses on failure** — `401` for an invalid session, `403` for a Member and `404` for an unknown user.

## Food and meal endpoints

Food reads are public. Food writes require an Admin session. Only the owner can read meal plans or complete an item. See the [Sprint 3 API and ERD](../sprints/SPRINT_3.md#design-and-data).

## Account and health decisions

- **D-03** — Normalized email, seven-day Bearer sessions and a local Admin created by `manage.py create-admin`. [Decision register](../PROJECT_SPEC.md#decision-register)
- **D-02** — Use the current profile, latest measurement, ages 19–78 and one of the five [activity codes](../../apps/api/health/calculations.py).

## Related files

- `apps/api/accounts/auth.py`, `apps/api/accounts/profiles.py`, `apps/api/accounts/schemas.py`, `apps/api/core/dependencies.py` — S1-04 auth and profile implementation.
- `apps/api/health/measurements.py`, `apps/api/health/schemas.py`, `apps/api/health/estimates.py` — S1-06 measurement ownership and TDEE estimate implementation.
- [Account administration](../../apps/api/accounts/admin.py) lists, locks and unlocks accounts. The `require_admin` check lives in the [shared dependencies](../../apps/api/core/dependencies.py).
- `apps/api/tests/test_auth.py`, `apps/api/tests/test_profiles.py` — account and profile tests, including password handling and validation responses.
- `apps/api/tests/test_measurements.py`, `apps/api/tests/test_permissions.py` — measurement tests plus cross-account and estimate tests.
- `apps/api/tests/test_admin.py` — Admin permissions, self-lock prevention, login during a lock, revocation, unlock and data preservation.
- [Storage models](../../apps/api/core/models.py) define `User`, `Profile`, `Session` and `Measurement`.
- `apps/api/migrations/versions/002_auth_and_ownership.py` — schema, constraints, and indexes for Sprint 1 accounts.
