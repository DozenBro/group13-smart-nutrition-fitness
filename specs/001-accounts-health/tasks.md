# Sprint 1 · Accounts and health

[Requirements](spec.md) · [Technical plan](plan.md) · [Tests](../../docs/testing/TRACEABILITY.md#sprint-1) · [Workbook](../../docs/overall/GROUP_13_PLAN.xlsx) · [All sprints](../README.md#feature-index)

Tá Anh coordinated the sprint from 6 November through the review on 21 November 2026. All eight stories were implemented. The lead reported a successful Sprint 1 walkthrough on Thắng’s machine. [Review follow-up](#human-review-record)

**Owner / reviewer** · Sprint status reflects delivery. Open checkboxes identify follow-up work.

## S1-01. Criteria, limits and D-01/D-02/D-07
**Tá Anh / Thắng** · W10 · 1.1 · Done · [#3](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/3) · [Decision register](../README.md#decision-register)

- [x] T101 Document limits in `specs/001-accounts-health/spec.md`.

## S1-02. Figma screens and error states
**Bảo / Tá Anh** · W11 · 1.2 · Done (lead report) · [Auth, profile, dashboard and Admin screens](../../docs/testing/walkthrough.html) · Figma link unrecorded · [T113](#s1-10-installation-and-account-checks).

## S1-03. Account and health schema migration
**Tuấn Anh / Đạt** · W10 · 1.4 · Done · [#4](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/4) · [#7](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/7) · [ERD](../entities/README.md)

- [x] T102 Establish ownership in `apps/api/core/models.py`.

## S1-04. Account and profile API contracts
**Tuấn Anh / Đạt** · W11 · 1.3 / 1.6 · Done · [#10](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/10) · [API contract](../../docs/design/README.md#api-reference) · Registration, login, logout, current user and profile. [T104](#s1-05-authentication-and-profile-screens) covers the client.

- [x] T103 [US-A01] FR-101 Register in `apps/api/accounts/auth.py`.

## S1-05. Authentication and profile screens
**Bảo + Tá Anh / Thắng** · W11 · 1.6 / 1.7 · Done · [#13](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/13)

- [x] T104 [US-A02] FR-102 Connect `apps/web/src/main.jsx` to session checks in `apps/api/core/dependencies.py` (S1-04, S1-05).
- [x] T105 [US-H01] FR-103 Persist profile inputs in `apps/api/accounts/profiles.py` via `apps/web/src/features/accounts/ProfileView.jsx`.

## S1-06. Private measurements
**Tuấn Anh + Đạt / Tá Anh** · W11 · 1.7 · Done · [#11](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/11) · [Ownership tests](../../apps/api/tests/test_permissions.py)

- [x] T106 [US-H02] FR-104 Scope records in `apps/api/health/measurements.py`.

## S1-07. BMI and TDEE
**Tá Anh / Thắng** · W11 · 1.7 · Implemented · [#2](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/2) · [Issue #1](https://github.com/DozenBro/group13-smart-nutrition-fitness/issues/1) · [D-02](spec.md#calculation-rules) · [Unit tests](../../apps/api/tests/test_health.py) · [Worked examples](../../docs/testing/TRACEABILITY.md#calculation-examples)

- [x] T107 [US-H03] FR-105 Calculate BMI in `apps/api/health/calculations.py`.
- [x] T108 [US-H04] FR-106 Handle unavailable TDEE in `apps/api/health/estimates.py`.
- [ ] T112 SC-102 Check invalid height and independently reproduce H-01 and H-02 from `docs/testing/TRACEABILITY.md`.

## S1-08. Dashboard and history chart
**Bảo / Hưng** · W11 · 1.7 · Done · [#14](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/14) · [Browser results](../../docs/testing/TRACEABILITY.md#verification-record)

- [x] T110 [US-H05] FR-107 Plot readings in `apps/web/src/features/health/HistoryChart.jsx`.

## S1-09. Admin lock and unlock
**Tuấn Anh + Bảo / Đạt** · W11 · 1.8 · Done · [#12](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/12) · [#14](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/14)

- [x] T109 [US-AD01] FR-108 Revoke sessions in `apps/api/accounts/admin.py`.
- [ ] T111 SC-101 Check isolation and locking in `apps/api/tests/test_admin.py`. Verify a valid token just before, at and after expiry in `apps/api/core/dependencies.py`.

## S1-10. Installation and account checks
**Hưng / Bảo** · Passed (lead report) · Member and Admin smoke test · [Test record](../../docs/testing/TRACEABILITY.md#verification-record)

- [ ] T113 Record U01–U04 in `docs/overall/GROUP_13_PLAN.xlsx` and review `docs/testing/walkthrough.html` against the submission (S1-02, S1-10, S1-11). Reuse the U11 results from [T309](../003-meals-daily-goals/tasks.md#s3-08-final-acceptance).

## S1-11. Sprint review and feedback
**Tá Anh + Hưng / whole team** · W11 · 1.9 · Done · [Review record](#human-review-record) · [T113 submission walkthrough](#s1-10-installation-and-account-checks)

## Rule references

S1-R01–02 cover [measurements and BMI](spec.md#us-h02). S1-R03–05 cover timestamps, ownership and [access control](spec.md#us-ad01). See [API errors](../../docs/design/README.md#api-reference) for S1-R06 and [test isolation](../../README.md#development-and-testing) for S1-R07.

## Human review record

| Follow-up | Owner / reviewer | Evidence to record |
| --- | --- | --- |
| D-02 | Tá Anh / Thắng | See T112 for the independent checks, including rounding. |
| D-03 | Tuấn Anh / Đạt | Check email, password, session and Admin provisioning rules against the implementation. |
| Regression | Tuấn Anh and Bảo / Đạt | Repeat [local checks](../../docs/testing/TRACEABILITY.md#member-walkthrough) and record differences. |
| S1-11 | Tá Anh and Hưng / team | The review is marked Done. Link the demonstrated commit, participant feedback and agreed Sprint 2 improvement. |

<details>
<summary>AI assistance and handover history</summary>

| Log | Work and evidence |
| --- | --- |
| S1-LOG-001 · 21 Nov | AI assisted with the TDEE source, helper, tests and [PR #2](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/2). At that stage the calculation and full suites passed. |
| S1-LOG-002 to 003 · 21 Nov | Task breakdown, database handover and editable ERD. See S1-01 to S1-03. |
| S1-LOG-004 to 007 · 21–22 Nov | Migration and Admin setup, authentication, profile, ownership, estimates and account controls. The sprint entries link PRs #7, #10, #11 and #12. |
| S1-LOG-008 to 011 · 22–23 Nov | Code and UI checks, browser walkthrough, persistence and OpenAPI comparison. See the [verification record](../../docs/testing/TRACEABILITY.md#verification-record). |
| S1-LOG-012 · Local changes after `48f1940` | AI assisted with account, estimate, database and UI fixes, consolidated the sprint notes and ran local checks. Team members record their own conclusions in the [review record](#human-review-record). |

</details>
