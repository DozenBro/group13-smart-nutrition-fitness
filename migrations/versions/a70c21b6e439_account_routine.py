"""Store the account's local demo calendar without editing completion logs."""
from datetime import timedelta

from alembic import op
import sqlalchemy as sa


revision = 'a70c21b6e439'
down_revision = 'f6a7b8c9d0e1'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('users', sa.Column('routine_started_on', sa.Date(), nullable=True))
    op.add_column('users', sa.Column('routine_completed_on', sa.Date(), nullable=True))
    op.add_column('users', sa.Column('routine_streak', sa.Integer(), nullable=False, server_default='0'))

    # Reconstruct only verifiable days. A replacement never counts as three
    # completions assembled from different menus. Keep the original logs intact.
    connection = op.get_bind()
    records = connection.execute(sa.text("""
        WITH menus AS (
            SELECT user_id, service_date AS day, max(id) AS plan_id
            FROM meal_plans GROUP BY user_id, service_date
        ), workouts AS (
            SELECT DISTINCT user_id, activity_date AS day FROM workout_logs
        ), dates AS (
            SELECT user_id, day FROM menus UNION SELECT user_id, day FROM workouts
        )
        SELECT d.user_id, d.day, w.user_id IS NOT NULL AS trained,
               (SELECT count(*) FROM meal_plan_items i
                JOIN meal_logs l ON l.item_id=i.id
                WHERE i.plan_id=m.plan_id AND l.activity_date=d.day) AS meals
        FROM dates d LEFT JOIN menus m USING (user_id, day)
        LEFT JOIN workouts w ON w.user_id=d.user_id AND w.day=d.day
        ORDER BY d.user_id, d.day
    """)).all()
    states = {}
    for owner, day, trained, meals in records:
        start, previous, count = states.setdefault(owner, (day, None, 0))
        if meals == 3 and (trained or (day - start).days % 2 == 1):
            count = count + 1 if previous == day - timedelta(days=1) else 1
            states[owner] = start, day, count
    for owner, (start, last, count) in states.items():
        connection.execute(sa.text("""
            UPDATE users SET routine_started_on=:start, routine_completed_on=:last,
                             routine_streak=:count WHERE id=:owner
        """), dict(start=start, last=last, count=count, owner=owner))


def downgrade():
    op.drop_column('users', 'routine_streak')
    op.drop_column('users', 'routine_completed_on')
    op.drop_column('users', 'routine_started_on')
