# 001 · Implementation plan

[Specification](spec.md) · [Design](../../docs/design/README.md) · [Entities](../entities/README.md) · [Verification](../../docs/testing/TRACEABILITY.md#sprint-1) · [Constitution](../../.specify/memory/constitution.md)

1. **Ownership.** Alembic migrates existing readings. FastAPI resolves the Bearer session before SQLAlchemy filters by owner. PostgreSQL session lookups cost a read but enable immediate revocation. Login rechecks the locked user row after password verification.
2. **Indicators.** Pydantic validates submissions. Decimal arithmetic in [calculations.py](../../apps/api/health/calculations.py) keeps rounding consistent. Changing the profile recalculates TDEE without rewriting measurements.
3. **Recovery.** React reads history and estimates separately. An extra request lets [Progress](../../apps/web/src/features/health/MeasurementsView.jsx) retain the latest 30 readings during estimate failures.

Use fictional fixtures and `fitness_test` for database tests. Review access boundaries before release.
