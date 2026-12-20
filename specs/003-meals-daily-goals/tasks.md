# 003 · Delivery and review

[Sprint 3 owners](../../docs/sprints/SPRINT_3.md#tasks-and-assignments) · [Sprint 2 ownership](../../docs/sprints/SPRINT_2.md#tasks-and-assignments) · [Spec](spec.md) · [Plan](plan.md)

## Catalog and eligibility

- [x] T301 [US-AD03] Implement FR-301 import and catalog permissions in `apps/api/nutrition/seed_foods.py` and `apps/api/nutrition/foods.py` (S3-02).
- [x] T302 [US-M01] Define FR-302 eligible portions in `data/meal_portions.json` and compare fixture totals in `apps/api/tests/test_meals.py` (S3-01).
- [x] T303 [US-M01] Select and persist FR-302 menus in `apps/api/nutrition/planner.py` and `apps/api/nutrition/meals.py` after T301–T302 (S3-03).

## Completion and verification

- [x] T304 [US-M02] Enforce FR-303 replacement and logging in `apps/api/nutrition/meals.py` and `apps/web/src/shared/routine.js` after T303 (S3-04).
- [x] T305 [US-S01] Combine FR-304 daily goals in `apps/api/routine.py` with workout completion and T304 (S2-06, S3-04).
- [x] T306 [US-S01] Exercise SC-301 and SC-302 using `apps/api/tests/test_meals.py` and `apps/web/tests/daily-summary.test.js` (S3-06).
- [x] T307 [US-M01] Document local setup and rehearsal in `README.md` and `docs/DEMO.md` (S3-07).
- [ ] T308 [US-AD03] Check the 60 food records and derived portions. Reconcile the number of eligible dishes with WBS 3.2 in `docs/overall/GROUP_13_PLAN.xlsx` (S3-02).
- [ ] T309 [US-M02] Record U07–U10 and coordinate U11–U12 (second machine and final release decision) in `docs/overall/GROUP_13_PLAN.xlsx` (S3-08).

S3-05 / US-C01 remains outside delivery under [D-04](../../docs/PROJECT_SPEC.md#decision-register).
