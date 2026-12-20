# Acceptance across features

The numbered criteria live with [accounts and health](../001-accounts-health/spec.md#user-scenarios), [workouts](../002-workout/spec.md#user-scenarios) and [meals and daily goals](../003-meals-daily-goals/spec.md#user-scenarios). Use these additional checks where features meet. Record observations in the [workbook](../../docs/overall/GROUP_13_PLAN.xlsx), never in a second checklist here.

## Daily goals

[BR-004](../business-requirements/README.md#br-004) → [UC-008](../use-cases/README.md#uc-008) → [US-S01](../003-meals-daily-goals/spec.md#us-s01) and [US-M02](../003-meals-daily-goals/spec.md#us-m02) → [tests](../../docs/testing/TRACEABILITY.md#sprint-3)

Start with a fresh fictional account on the `4c39bdc` seed. Run U06 once, then continue U07–U09 on the same account. Use H-01 from the [worked examples](../../docs/testing/TRACEABILITY.md#calculation-examples). The following totals are fixture expectations. Edits to the catalog can change them.

| Case | Action | Expected result |
| --- | --- | --- |
| U06 | Generate Maintenance, complete session 1, change goal and try again. | One workout, zero credits. No second session today. |
| U07 | Request Vegetarian at 150,000 VND. Before logging, try 1 VND. | 2,595 kcal for 148,000 VND. The failed search keeps that plan. |
| U08 | Finish breakfast, check Preferences, then finish lunch and dinner. | The first meal locks the menu. Logged calories rise from 0 to 878, 1,723 and 2,595. If training is complete, the last meal opens a rest day at 0 kcal with streak 1. |
| U09 | Request Vegetarian again at 100,000 then 150,000 VND. Complete the meals and sign in again. | First no match, then 2,589 kcal for 141,000 VND. No previous dishes. Day 3 is a training day with streak 2. |

**Separate retry case.** The [two-tab test](../../apps/api/tests/test_meals.py#L286) skips day 1. Two simultaneous saves of the last rest-day meal must cause exactly one advance. Its day 3 streak is **1**, since only day 2 was completed.

## Quality gates

| Quality | Observable acceptance condition | Check |
| --- | --- | --- |
| Privacy | No cross-account readings, menu details or completion writes. A revoked token cannot regain access after unlock. | U04, U10 and [ownership tests](../../docs/testing/TRACEABILITY.md#sprint-1) |
| Recovery | A failed estimate leaves saved readings visible. Restarting the API and database retains completed records. | U03, U11 |
| Usability | On a phone, a Member can open Progress, read chart units and distinguish a failed load from an empty history. | U03 |
| Release | A second tester records build, machine and actual outcome. The reviewer records unresolved risks before a release decision. | U11, U12 |
