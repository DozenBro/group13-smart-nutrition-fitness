# Sprint 1 Foundation and Health Tracking

**Goal** — Members can sign in, save their profile and measurements, and track BMI and estimated daily energy use (TDEE). Admins can manage account access.

**Outcome** — All eight stories are implemented. The sprint review is complete. The project lead reported a successful Member/Admin walkthrough on Thắng’s machine. The [remaining checks](#human-review-record) cover specific errors and independent reviews.

[Tasks](#tasks-and-assignments) · [Acceptance criteria](#user-stories-and-acceptance-criteria) · [Demo steps](../testing/SPRINT_1_TEST_PLAN.md#member-walkthrough) · [Test results](#testing-and-acceptance)

<a id="first-action-for-each-member"></a>
<a id="implementation-checklists"></a>

## Tasks and Assignments

Tá Anh coordinated Sprint 1 from 6 November to the review on 21 November 2026. The plan column gives the course week and work package. The last column links to the deliverable or its verification.

| Task | Deliverable | Owner / reviewer | Plan · WBS | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| S1-01 | Finalize criteria, limits, and D-01/D-02/D-07 | Tá Anh / Thắng | W10 · 1.1 | Done | [#3](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/3) · [Decision register](../PROJECT_SPEC.md#decision-register) |
| S1-02 | Figma auth/profile/dashboard/admin and error states | Bảo / Tá Anh | W11 · 1.2 | Done (lead report) | [Screen evidence](../testing/walkthrough.html). Original Figma link unrecorded |
| S1-03 | User/profile/session/measurement ERD and migration | Tuấn Anh / Đạt | W10 · 1.4 | Done | [#4](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/4) · [#7](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/7) · [ERD](../design/SPRINT_1_ERD.md) |
| S1-04 | Registration/login/logout/current-user/profile contracts and backend | Tuấn Anh / Đạt | W11 · 1.3 / 1.6 | Done | [#10](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/10) · [API contract](../design/SPRINT_1_API.md) |
| S1-05 | Authentication and profile interface | Bảo + Tá Anh / Thắng | W11 · 1.6 / 1.7 | Done | [#13](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/13) |
| S1-06 | Ownership filtering for measurements and cross-account tests | Tuấn Anh + Đạt / Tá Anh | W11 · 1.7 | Done | [#11](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/11) · [Ownership tests](../../apps/api/tests/test_permissions.py) |
| S1-07 | Sourced TDEE equation, independent examples, and unit tests | Tá Anh / Thắng | W11 · 1.7 | Implemented | [#2](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/2) · [Issue #1](https://github.com/DozenBro/group13-smart-nutrition-fitness/issues/1) |
| S1-08 | BMI/TDEE dashboard and history chart | Bảo / Hưng | W11 · 1.7 | Done | [#14](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/14) · [Browser results](../testing/SPRINT_1_TEST_PLAN.md#verification-record) |
| S1-09 | Admin API/UI lock/unlock and locked-user session tests | Tuấn Anh + Bảo / Đạt | W11 · 1.8 | Done | [#12](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/12) · [#14](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/14) |
| S1-10 | Local installation and Sprint 1 Member/Admin smoke test | Hưng / Bảo | — | Passed (lead report) | [Test record](../testing/SPRINT_1_TEST_PLAN.md#verification-record) |
| S1-11 | Sprint 1 review, feedback, and improvements | Tá Anh + Hưng / whole team | W11 · 1.9 | Done | [Review record](#human-review-record) |

## User Stories and Acceptance Criteria

Each story lists the expected behavior. **Partial** identifies a gap in implementation or verification. Task status above reflects delivery. [Definition of Done](../PROJECT_SPEC.md#definition-of-done) · [Defect register](../PROJECT_STATUS.md#open-defects)

### US-A01 Register an Account

As a new user, I want to create a Member account so I can sign in. [Registration tests](../../apps/api/tests/test_auth.py)

- **AC1 · Verified** — A valid registration creates a usable Member account.
- **AC2 · Verified** — Duplicate emails are rejected regardless of letter case.
- **AC3 · Verified in API tests** — Store only password hashes. Registration and login validation responses omit rejected input values. Keep credentials out of logs.
- **AC4 · Verified** — Registration cannot grant Admin privileges.

### US-A02 Log In and Log Out

As a Member, I want to access my records and end my session when finished.

- **AC1 · Verified on refresh** — Valid credentials start a session that survives refresh within its seven-day lifetime.
- **AC2 · Verified** — Invalid credentials produce a consistent error.
- **AC3 · Verified** — Logout revokes the session. If the request is interrupted, the app clears the tab and warns that server revocation is unconfirmed.
- **AC4 · Verified for Sprint 1 routes** — Protected routes reject unauthenticated requests with 401.
- **AC5 · Verified in tests** — The server rejects Member calls to Admin routes, including food writes. See [US-AD03](SPRINT_3.md#us-ad03-manage-vietnamese-foods).

### US-H01 Update a Profile

As a Member, I want to save the inputs for my estimate. [Profile tests](../../apps/api/tests/test_profiles.py)

- **AC1 · Specified** — D-02 defines age, sex and activity choices. The original design date was not recorded.
- **AC2 · Verified** — Refresh restores the signed-in Member’s saved profile.
- **AC3 · Verified** — Invalid edits show an error and preserve the previous values.
- **AC4 · Verified at the API** — A Member cannot read or edit another profile by submitting its ID.

### US-H02 Record Body Measurements

As a Member, I want to keep a history of my weight and height. [Measurement tests](../../apps/api/tests/test_measurements.py) · [Ownership tests](../../apps/api/tests/test_permissions.py)

- **AC1 · Verified** — Each valid record has an owner and a server timestamp.
- **AC2 · Verified** — Refresh and application restart preserve saved records.
- **AC3 · Verified** — Zero height and out-of-range values create no record.
- **AC4 · Verified** — The authenticated session determines ownership. A submitted user ID cannot override it.
- **AC5 · Verified** — A failed save leaves previous rows intact. An unavailable estimate leaves the saved row visible.

### US-H03 View BMI

As a Member, I want to see BMI calculated from my latest measurements.

- **AC1 · Verified** — 70 kg at 175 cm displays 22.86.
- **AC2 · Verified** — The backend converts centimetres to metres and rounds as specified in S1-R02.
- **AC3 · Verified in Edge** — Show the current Member’s BMI or prompt for the first record. Separate tabs retain their own signed-in accounts.
- **AC4 · Partial** — Tests cover the agreed limits. Independent review of the calculation examples remains open.

### US-H04 View TDEE

As a Member, I want to see my estimated daily energy use. [Calculation tests](../../apps/api/tests/test_health.py) · [Worked examples](../testing/SPRINT_1_TEST_PLAN.md#calculation-examples)

- **AC1 · Verified** — D-02 documents the equation, source, applicable ages, inputs, factors and rounding.
- **AC2 · Verified** — Unit tests compare the calculation with two worked examples.
- **AC3 · Verified** — Show missing inputs for incomplete profiles. When resting energy is non-positive, keep BMI and history visible and ask the Member to check their inputs.
- **AC4 · Verified** — The dashboard labels the result as an estimate in kcal/day.

### US-H05 View History and Charts

As a Member, I want to compare my recorded measurements over time.

- **AC1 · Verified in Edge** — The table and chart follow the signed-in account in each tab.
- **AC2 · Verified** — The table shows newest first. Charts show chronological order and units.
- **AC3 · Verified** — Saving and reloading restores the persisted records and chart.
- **AC4 · Verified** — Distinguish loading, empty and error states. Failed history reads display an error. Estimate failures preserve saved history.

### US-AD01 Manage Account Status

As an Admin, I want to control account access while preserving user records. [Admin tests](../../apps/api/tests/test_admin.py)

- **AC1 · Verified** — An Admin can list accounts, see status, lock and unlock.
- **AC2 · Verified** — Account administration returns 403 to a Member.
- **AC3 · Verified** — Locking revokes existing sessions and prevents new logins. The [concurrent login test](../../apps/api/tests/test_admin.py) pauses password verification while the Admin locks the account.
- **AC4 · Verified** — Unlocking allows a fresh login and restores access to saved data.
- **AC5 · Verified** — Account lists omit passwords and hashes.

## Sprint 1 Rules

| ID | Rule |
| --- | --- |
| S1-R01 | Weight above 0 through 500 kg and height 50–250 cm inclusive, each with up to two decimal places. |
| S1-R02 | BMI = weight in kg / height in metres squared. Round half up to two decimal places. |
| S1-R03 | The server timestamps records. Activity dates use Vietnam time (UTC+7). |
| S1-R04 | The authenticated account owns its profile and measurements. |
| S1-R05 | Only Admins manage accounts. Locking revokes existing sessions and blocks login until unlock. |
| S1-R06 | Return 401 for a missing or invalid session, 403 for insufficient permissions and 422 for invalid fields. |
| S1-R07 | Run database tests against `fitness_test` using [the project test command](../../README.md#development-and-testing). |

<a id="database-deliverables-for-s1-03"></a>

**Database handover** — For S1-03, Tuấn Anh and Đạt check user, profile, session and measurement relationships on a fresh install and an upgrade. Confirm that existing measurements retain an owner and the history index matches the design. [ERD and migration checklist](../design/SPRINT_1_ERD.md) · [API contract](../design/SPRINT_1_API.md) · [Decisions](../PROJECT_SPEC.md#decision-register)

## Testing and Acceptance

| Evidence | Result |
| --- | --- |
| [Walkthrough and restart](../testing/SPRINT_1_TEST_PLAN.md#verification-record) | Edge recovered both measurements and the profile after the API and PostgreSQL restarted at `cf6bfa0`. The lead reported the second-machine pass on 3 December without a build ID or per-step results. |
| [CI on main](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/48468176292) | CI passed on `d9a29fa`. The committed tree of `48f1940` matched it. The subsequent local changes passed 156 backend tests with one deprecation warning and a production React build. |
| Edge on the local build, fresh PostgreSQL | Registration, profile, two measurements, invalid height, refresh and Admin lock/unlock passed. The 70 kg example showed BMI 22.86 and TDEE 2594.31 kcal/day. |
| Regression checks | Edge verified two accounts in separate tabs, failed reads, failed saves and an interrupted logout. A non-positive resting energy returned 200 with BMI and `tdee: null`. [Details](../testing/SPRINT_1_TEST_PLAN.md#verification-record) |

### Human review record

Use U01–U04 and U11 in the [workbook](../GROUP_13_PLAN.xlsx) on the current build. See the [test matrix](../testing/TRACEABILITY.md#sprint-1).

| Follow-up | Owner / reviewer | Evidence to record |
| --- | --- | --- |
| D-02 | Tá Anh / Thắng | Independent calculations of H-01 and H-02, including rounding. |
| D-03 | Tuấn Anh / Đạt | Check email, password, session and Admin provisioning rules against the implementation. |
| Regression checks | Tuấn Anh and Bảo / Đạt | Repeat the [local checks](../testing/SPRINT_1_TEST_PLAN.md#verification-record) on the submission build and record any differences. |
| Review notes (S1-11) | Tá Anh and Hưng / team | The review is marked Done. Link the demonstrated commit, participant feedback and agreed Sprint 2 improvement. |

<a id="s1-log-001-ai-assisted-s1-07-handover-example"></a>

<details>
<summary>AI assistance and handover history</summary>

| Log | Work and evidence |
| --- | --- |
| S1-LOG-001 · 21 Nov | AI assisted with the TDEE source, helper, tests and [PR #2](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/2). At that stage 47 calculation tests and 59 full-suite tests passed. The AI review repeated the 47 cases. |
| S1-LOG-002 to 003 · 21 Nov | Task breakdown, database handover and editable ERD. See S1-01 to S1-03. |
| S1-LOG-004 to 007 · 21–22 Nov | Migration and Admin setup, authentication, profile, ownership, estimates and account controls. The task table links PRs #7, #10, #11 and #12. |
| S1-LOG-008 to 011 · 22–23 Nov | Code and UI checks, browser walkthrough, persistence and OpenAPI comparison. See the [verification record](../testing/SPRINT_1_TEST_PLAN.md#verification-record). |
| S1-LOG-012 · Local changes after `48f1940` | AI assisted with account, estimate, database and UI fixes, consolidated the sprint notes and ran local checks. Team members record their own conclusions in the [review record](#human-review-record). |

</details>
