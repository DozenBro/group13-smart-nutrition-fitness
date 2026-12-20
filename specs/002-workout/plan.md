# Workout design

[Requirements](spec.md) · [Design](../../docs/design/README.md) · [Entities](../entities/README.md) · [Constitution](../../.specify/memory/constitution.md)

1. **Select.** FastAPI resolves the account from its session. [The planner](../../apps/api/workouts/planner.py) rotates sorted category queues. Selection is reproducible but the same inputs can yield the same plan.
2. **Save.** [Routes](../../apps/api/workouts/routes.py) build a valid draft before archiving the old plan. PostgreSQL stores a snapshot for React to display after catalog edits. This costs extra storage.
3. **Complete.** Lock the account, check ownership and active status, then detect retries before checking day eligibility. Commit the log and [daily progress](../../apps/api/routine.py) together. Concurrent updates for one account wait.

[Verification](../../docs/testing/TRACEABILITY.md#sprint-2) · [Tasks](tasks.md)
