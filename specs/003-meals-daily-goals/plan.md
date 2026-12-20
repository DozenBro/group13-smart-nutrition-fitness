# 003 · Implementation plan

[Spec](spec.md) · [Tasks](tasks.md) · [Constitution](../../.specify/memory/constitution.md) · [Entities](../entities/README.md) · [Design](../../docs/design/README.md#completion)

## Dependencies and decisions

1. **Catalog.** [Seed logic](../../apps/api/nutrition/seed_foods.py) reads the CSV and bundled portions. A stable seed name protects Admin edits. A food may be searchable without qualifying as a meal.
2. **Selection.** [FastAPI](../../apps/api/nutrition/meals.py) reads the [health estimate](../001-accounts-health/spec.md#us-h04). The [planner](../../apps/api/nutrition/planner.py) evaluates breakfast × lunch × dinner combinations with decimal arithmetic. Fixed portions make ranking deterministic but can leave no solution. Save the target, prices, nutrients and rule version with the menu.
3. **Completion.** The meal and [workout routes](../../apps/api/workouts/routes.py) lock the same account row. [Routine](../../apps/api/routine.py) updates progress inside the log transaction. A row lock serializes competing requests for that account. Keep real timestamps separate from the demo date.
4. **Display.** [React](../../apps/web/src/shared/routine.js) counts items from the menu flagged `can_complete`. Meals shows logged calories against the planned total. Today shows the same logged calories against the daily target. Reload progress after completion. API ownership and write checks still apply if the screen is stale.

## Verification

Use [meal tests](../../docs/testing/TRACEABILITY.md#sprint-3) and [streak tests](../../docs/testing/TRACEABILITY.md#sprint-2). Check both completion orders, rollback, concurrent requests and isolation. Review fixture sources separately. S3-D04 keeps acceptance local.
