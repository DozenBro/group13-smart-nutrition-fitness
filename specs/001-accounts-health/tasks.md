# 001 · Tasks

[Plan](plan.md) · [Sprint owners and evidence](../../docs/sprints/SPRINT_1.md)

## Foundations

- [x] T101 Document limits in `specs/001-accounts-health/spec.md` (S1-01).
- [x] T102 Establish ownership in `apps/api/core/models.py` (S1-03).

## Implementation

- [x] T103 [US-A01] FR-101 Register in `apps/api/accounts/auth.py` (S1-04).
- [x] T104 [US-A02] FR-102 Connect `apps/web/src/main.jsx` to session checks in `apps/api/core/dependencies.py` (S1-04, S1-05).
- [x] T105 [US-H01] FR-103 Persist profile inputs in `apps/api/accounts/profiles.py` via `apps/web/src/features/accounts/ProfileView.jsx` (S1-05).
- [x] T106 [US-H02] FR-104 Scope records in `apps/api/health/measurements.py` (S1-06).
- [x] T107 [US-H03] FR-105 Calculate BMI in `apps/api/health/calculations.py` (S1-07).
- [x] T108 [US-H04] FR-106 Handle unavailable TDEE in `apps/api/health/estimates.py` (S1-07).
- [x] T109 [US-AD01] FR-108 Revoke sessions in `apps/api/accounts/admin.py` (S1-09).
- [x] T110 [US-H05] FR-107 Plot readings in `apps/web/src/features/health/HistoryChart.jsx` (S1-08).

## Verification

Checked items identify delivered work. Record human checks separately.

- [ ] T111 SC-101 Check isolation and locking in `apps/api/tests/test_admin.py`. Verify a valid token just before, at and after expiry in `apps/api/core/dependencies.py` (S1-09).
- [ ] T112 SC-102 Check invalid height and independently reproduce H-01 and H-02 from `docs/testing/TRACEABILITY.md` (S1-07).
- [ ] T113 Record U01–U04 in `docs/overall/GROUP_13_PLAN.xlsx` and review `docs/testing/walkthrough.html` against the submission (S1-02, S1-10, S1-11). Reuse the U11 results from T309.
