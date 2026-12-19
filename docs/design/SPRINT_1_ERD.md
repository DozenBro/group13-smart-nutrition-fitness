# Sprint 1 Detailed ERD

**21 November 2026 · Proposed target schema · Team review pending**

[Open the editable Figma design](https://www.figma.com/design/PeCVNPvqxn1UOfWI806p8F/Group-13---Sprint-1-Detailed-ERD?node-id=2-2) · [Mermaid source](SPRINT_1_ERD.mmd) · [Sprint 1 requirements](../sprints/SPRINT_1.md) · [Calculation examples](../testing/SPRINT_1_TEST_PLAN.md#calculation-examples)

Read the four Sprint 1 tables through one Member’s actions. Registering creates a `users` row. Logging in creates a `sessions` row. Saving health settings creates or updates one `profiles` row. Saving weight and height twice creates two `measurements` rows linked to that Member. BMI and TDEE are calculated when the API responds. [Try this flow](../testing/SPRINT_1_TEST_PLAN.md#member-walkthrough)

## Implementation Checkpoint

Revision `002_auth_and_ownership` introduced accounts, sessions, profiles and ownership. Revision `d4e5f6a7b8c9` restores measurement ownership constraints after the workout migration and adds workout owner foreign keys. [Migration](../../apps/api/migrations/versions/d4e5f6a7b8c9_restore_ownership_and_plan_media.py)

| What to check | Diagram target | Current database or API |
| --- | --- | --- |
| Who owns a measurement? | One user per measurement, indexed for history by owner and time. | `measurements.user_id` is required and references `users.id`. The history index orders by owner, creation time and ID. |
| How is age stored? | `SMALLINT` | The current column uses `INTEGER`. The allowed age range is a separate input rule. |
| Where is email normalized? | Lowercase, trimmed email | The API normalizes email. The database has no normalization `CHECK`. |
| What happens on a referenced delete? | Explicit `ON DELETE RESTRICT` | The current foreign keys use the PostgreSQL default `NO ACTION`. |

The team recorded D-02, D-03 and D-05 in the [decision register](../PROJECT_SPEC.md#decision-register). [Migration verification](../PROJECT_STATUS.md#repository-and-verification)

## Relationship Diagram

`PK` identifies a row. `FK` links it to a row in another table. A Member may have zero or one profile, many sessions and many measurements. The editable diagram below matches the [Mermaid source](SPRINT_1_ERD.mmd).

```mermaid
erDiagram
    direction LR

    users ||--o| profiles : has
    users ||..o{ sessions : authenticates
    users ||..o{ measurements : owns

    users {
        integer id PK "NN; auto-generated"
        text email UK "NN; normalized lower trim"
        text password_hash "NN; never plaintext"
        text role "NN; default member; member or admin"
        boolean is_locked "NN; default false"
        timestamptz created_at "NN; default now"
        timestamptz updated_at "NN; maintained on update"
    }

    profiles {
        integer user_id PK, FK "NN; references users.id"
        smallint age_years "NULL allowed; proposed 19 to 78"
        text sex_for_equation "NULL allowed; male or female"
        text activity_level "NULL allowed; reviewed code list"
        timestamptz created_at "NN; default now"
        timestamptz updated_at "NN; maintained on update"
    }

    sessions {
        integer id PK "NN; auto-generated"
        integer user_id FK "NN; references users.id"
        text token_hash UK "NN; opaque token digest only"
        timestamptz created_at "NN; default now"
        timestamptz expires_at "NN; after created_at"
        timestamptz revoked_at "NULL means not revoked"
    }

    measurements {
        integer id PK "NN; preserve existing IDs"
        integer user_id FK "NEW; target NN; users.id"
        numeric weight_kg "NN; NUMERIC(5,2); greater than 0 up to 500"
        numeric height_cm "NN; NUMERIC(5,2); 50 to 250"
        timestamptz created_at "NN; server default now"
    }
```

## Existing and Proposed Structures

- Existing: `measurements.id`, `weight_kg`, `height_cm`, `created_at`, and the measurement-range constraints in `apps/api/core/models.py` and migration `001_measurements`.
- Proposed additions: `users`, `profiles`, `sessions`, and `measurements.user_id`.
- Proposed convention: integer identifiers compatible with existing measurement IDs; timestamps use PostgreSQL `TIMESTAMPTZ`. All new foreign keys use `ON DELETE RESTRICT` until an account-deletion policy is agreed. Sprint 1 uses lock/unlock and retains records.
- Future workout/meal/challenge structures are outside this Sprint 1 ERD. Alembic's migration-version table is infrastructure rather than a domain entity.

## Legend and Cardinalities

`PK`: primary key. `FK`: foreign key. `UK`: unique constraint. `NN`: not null. A field marked nullable can be absent in the database.

- One user has **zero or one profile**. Each profile belongs to exactly one user. `profiles.user_id` is both its PK and FK, enforcing at most one profile per account.
- One user has **zero or many sessions**. Each session belongs to exactly one user.
- One user has **zero or many measurements**. Each measurement belongs to exactly one user in the target schema.
- The profile relation is identifying because the parent key is the child's PK. Session/measurement relations are non-identifying because each child has its own PK; their user foreign keys are still mandatory.

## users

- `id INTEGER`: PK, NN, auto-generated. Other domain tables reference this value.
- `email TEXT`: NN, UK. Proposed normalization is lowercasing and trimming before storage, with a matching database check. Exact accepted email syntax/normalization belongs to D-03.
- `password_hash TEXT`: NN. Store the result of the maintained hashing library agreed under D-03. Never store or return plaintext passwords.
- `role TEXT`: NN, default `member`, proposed CHECK in `member`, `admin`. Registration creates `member`; initial Admin creation is a separate controlled operation.
- `is_locked BOOLEAN`: NN, default false. Authorization checks account status on protected requests, including requests using old sessions.
- `created_at TIMESTAMPTZ`: NN, default `now()`.
- `updated_at TIMESTAMPTZ`: NN, default `now()` on insert; update explicitly in the application or an agreed trigger. The default alone does not update this field when another column changes.

The unique email constraint supplies its lookup index. Do not expose password hashes or session-token data in account-list responses.

## profiles

- `user_id INTEGER`: PK, FK, NN, references `users.id`.
- `age_years INTEGER` is nullable in PostgreSQL. When supplied it must be 19–78 inclusive. Members update age manually.
- `sex_for_equation TEXT`: nullable; proposed CHECK `male` or `female` when present. This chooses a published equation coefficient. Do not infer it from a name or default an unsupported value to another category.
- `activity_level TEXT`: nullable; proposed CHECK in the reviewed codes below when present.
- `created_at TIMESTAMPTZ`: NN, default `now()`.
- `updated_at TIMESTAMPTZ`: NN, default on insert, explicitly maintained on update.

Absent/incomplete profiles are permitted so an account can exist before calculation inputs are supplied. The API reports missing inputs and leaves TDEE unavailable until all required values exist. Weight/height remain in measurement history and are not duplicated in the profile.

The current helper proposal maps `sedentary` to 1.2, `lightly_active` to 1.375, `moderately_active` to 1.55, `active` to 1.725, and `very_active` to 1.9. D-02 adopts these values. The backend owns the mapping; the client submits a code rather than an arbitrary multiplier. A separate lookup table is not needed for this proposed fixed code list.

## sessions

- `id INTEGER`: PK, NN, auto-generated, an internal row ID rather than an authentication secret.
- `user_id INTEGER`: FK, NN, references `users.id`.
- `token_hash TEXT`: NN, UK, a digest of an opaque random session token. The raw token is not stored in this table. Token generation, digest format, cookie/CSRF handling, and expiry duration are specified under D-03.
- `created_at TIMESTAMPTZ`: NN, default `now()`.
- `expires_at TIMESTAMPTZ`: NN, CHECK greater than `created_at`.
- `revoked_at TIMESTAMPTZ`: nullable, CHECK null or greater than/equal to `created_at`.

Add an index on `sessions(user_id)` for account-wide session handling. The unique token-hash constraint supports lookup. A session is usable only if not revoked, not expired at request time, and its account is unlocked. Those request-time conditions are backend logic, not supplied by a foreign key or a timestamp column alone.

Logout must revoke the current session by setting `revoked_at`. Locking an account must revoke its existing sessions as well as set `users.is_locked`; perform those changes atomically. Unlocking must not clear prior revocations or restore old tokens. The member must log in again to obtain a new session.

## measurements

- `id INTEGER`: existing PK and generated-ID behavior. Preserve current IDs/defaults during upgrade.
- `user_id INTEGER` references `users.id` and is required. Migration 002 assigned legacy fictional records to the demo account.
- `weight_kg NUMERIC(5,2)`: NN, existing CHECK greater than 0 and at most 500 kg.
- `height_cm NUMERIC(5,2)`: NN, existing CHECK 50 through 250 cm inclusive.
- `created_at TIMESTAMPTZ`: NN, server default `now()`. The server supplies the recording time.

The `measurements(user_id, created_at DESC, id DESC)` index supports newest-first reads. The API always takes the owner from the authenticated session.

BMI is calculated from each measurement. TDEE requires the selected measurement and the applicable profile under the agreed history policy. No BMI/TDEE result column or historical profile-snapshot structure is included in this proposal. Do not label a calculation using today's profile as the original historical TDEE estimate.

## Migration and review notes

- D-02 and D-03 define the accepted inputs and session rules. D-05 makes measurements append-only and uses UTC+7 for activity dates.

The upgrade validates existing owners. If legacy data lacks a valid owner, reconcile the records before retrying. Preserve their original IDs and timestamps.

## Implementation and Review Handoff

1. Review the four tables, fields, and cardinalities with the group; check alignment with D-02/D-03/D-05.
2. Review the existing SQLAlchemy models and migration chain; implement any correction as a new migration, preserving applied history.
3. Confirm that the upgrade preserves existing measurements, workout plans and logs and retains the expected history index.
4. Verify clean database creation and upgrade against isolated test data, preserving IDs, values, and ownership.
5. Review the existing seed-demo/create-admin and authenticated API/tests against decisions and the open defect list; do not recreate them from scratch.
6. Ask the assigned reviewer to check both the schema and actual migration evidence. An ERD alone does not complete S1-03.

No application code, migrations, live database contents, or team approval are changed by these design files.
