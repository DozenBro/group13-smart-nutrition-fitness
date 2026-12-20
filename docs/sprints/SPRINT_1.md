# Sprint 1 · Accounts and health

**Goal** — Members can sign in, save their profile and measurements, and track BMI and estimated daily energy use (TDEE). Admins can manage account access.

**Outcome** — All eight stories are implemented. The sprint review is complete. The project lead reported a successful Member/Admin walkthrough on Thắng’s machine. The [remaining checks](#human-review-record) cover specific errors and independent reviews.

[Assignments](#tasks-and-assignments) · [Stories and criteria](../../specs/001-accounts-health/spec.md) · [Technical tasks](../../specs/001-accounts-health/tasks.md) · [Test evidence](../testing/TRACEABILITY.md#sprint-1)

## Tasks and Assignments

Tá Anh coordinated Sprint 1 from 6 November to the review on 21 November 2026. The plan column gives the course week and work package. The last column links to the deliverable or its verification.

| Task | Deliverable | Owner / reviewer | Plan · WBS | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| S1-01 | Finalize criteria, limits, and D-01/D-02/D-07 | Tá Anh / Thắng | W10 · 1.1 | Done | [#3](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/3) · [Decision register](../PROJECT_SPEC.md#decision-register) |
| S1-02 | Figma auth/profile/dashboard/admin and error states | Bảo / Tá Anh | W11 · 1.2 | Done (lead report) | [Screen evidence](../testing/walkthrough.html). Original Figma link unrecorded |
| S1-03 | User/profile/session/measurement ERD and migration | Tuấn Anh / Đạt | W10 · 1.4 | Done | [#4](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/4) · [#7](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/7) · [ERD](../design/README.md#data-model) |
| S1-04 | Registration/login/logout/current-user/profile contracts and backend | Tuấn Anh / Đạt | W11 · 1.3 / 1.6 | Done | [#10](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/10) · [API contract](../design/README.md#api-reference) |
| S1-05 | Authentication and profile interface | Bảo + Tá Anh / Thắng | W11 · 1.6 / 1.7 | Done | [#13](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/13) |
| S1-06 | Ownership filtering for measurements and cross-account tests | Tuấn Anh + Đạt / Tá Anh | W11 · 1.7 | Done | [#11](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/11) · [Ownership tests](../../apps/api/tests/test_permissions.py) |
| S1-07 | Sourced TDEE equation, independent examples, and unit tests | Tá Anh / Thắng | W11 · 1.7 | Implemented | [#2](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/2) · [Issue #1](https://github.com/DozenBro/group13-smart-nutrition-fitness/issues/1) |
| S1-08 | BMI/TDEE dashboard and history chart | Bảo / Hưng | W11 · 1.7 | Done | [#14](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/14) · [Browser results](../testing/TRACEABILITY.md#verification-record) |
| S1-09 | Admin API/UI lock/unlock and locked-user session tests | Tuấn Anh + Bảo / Đạt | W11 · 1.8 | Done | [#12](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/12) · [#14](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/14) |
| S1-10 | Local installation and Sprint 1 Member/Admin smoke test | Hưng / Bảo | — | Passed (lead report) | [Test record](../testing/TRACEABILITY.md#verification-record) |
| S1-11 | Sprint 1 review, feedback, and improvements | Tá Anh + Hưng / whole team | W11 · 1.9 | Done | [Review record](#human-review-record) |

**Original rule IDs.** S1-R01–02 cover [measurements and BMI](../../specs/001-accounts-health/spec.md#us-h02). S1-R03–05 cover timestamps, ownership and [access control](../../specs/001-accounts-health/spec.md#us-ad01). See [API errors](../design/README.md#api-reference) for S1-R06 and [test isolation](../../README.md#development-and-testing) for S1-R07.

## Testing and Acceptance

[Verification record](../testing/TRACEABILITY.md#verification-record) · [Story tests](../testing/TRACEABILITY.md#sprint-1) · [Formula and examples](../testing/TRACEABILITY.md#calculation-examples)

### Human review record

Use U01–U04 and U11 in the [workbook](../overall/GROUP_13_PLAN.xlsx) on the current build.

| Follow-up | Owner / reviewer | Evidence to record |
| --- | --- | --- |
| D-02 | Tá Anh / Thắng | Independent calculations of H-01 and H-02, including rounding. |
| D-03 | Tuấn Anh / Đạt | Check email, password, session and Admin provisioning rules against the implementation. |
| Regression checks | Tuấn Anh and Bảo / Đạt | Repeat the [local checks](../testing/TRACEABILITY.md#member-walkthrough) on the submission build and record any differences. |
| Review notes (S1-11) | Tá Anh and Hưng / team | The review is marked Done. Link the demonstrated commit, participant feedback and agreed Sprint 2 improvement. |

<details>
<summary>AI assistance and handover history</summary>

| Log | Work and evidence |
| --- | --- |
| S1-LOG-001 · 21 Nov | AI assisted with the TDEE source, helper, tests and [PR #2](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/2). At that stage the calculation and full suites passed. |
| S1-LOG-002 to 003 · 21 Nov | Task breakdown, database handover and editable ERD. See S1-01 to S1-03. |
| S1-LOG-004 to 007 · 21–22 Nov | Migration and Admin setup, authentication, profile, ownership, estimates and account controls. The task table links PRs #7, #10, #11 and #12. |
| S1-LOG-008 to 011 · 22–23 Nov | Code and UI checks, browser walkthrough, persistence and OpenAPI comparison. See the [verification record](../testing/TRACEABILITY.md#verification-record). |
| S1-LOG-012 · Local changes after `48f1940` | AI assisted with account, estimate, database and UI fixes, consolidated the sprint notes and ran local checks. Team members record their own conclusions in the [review record](#human-review-record). |

</details>
