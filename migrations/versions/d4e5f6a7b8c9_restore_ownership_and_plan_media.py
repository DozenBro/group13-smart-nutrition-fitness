"""Restore measurement ownership, link workouts to users and preserve plan media."""

from alembic import op
import sqlalchemy as sa


revision = 'd4e5f6a7b8c9'
down_revision = 'c3d4e5f6a7b8'
branch_labels = None
depends_on = None


def upgrade():
    # PostgreSQL validates existing rows. An unknown owner must be reconciled
    # before retrying the migration, never assigned to an arbitrary account.
    op.alter_column('measurements', 'user_id', existing_type=sa.Integer(), nullable=False)
    op.create_index('ix_measurements_user_created', 'measurements', [
        'user_id', sa.text('created_at DESC'), sa.text('id DESC'),
    ])
    op.create_foreign_key('fk_workout_plans_user', 'workout_plans', 'users', ['user_id'], ['id'])
    op.create_foreign_key('fk_workout_logs_user', 'workout_logs', 'users', ['user_id'], ['id'])

    op.add_column('plan_items', sa.Column('image_url', sa.Text(), nullable=True))
    op.add_column('plan_items', sa.Column('video_url', sa.Text(), nullable=True))
    # Older plans had no media snapshot. Only copy links for the same exercise.
    op.execute("""
        UPDATE plan_items AS item
        SET image_url = exercise.image_url, video_url = exercise.video_url
        FROM exercises AS exercise
        WHERE item.exercise_id = exercise.id AND item.exercise_name = exercise.name
    """)


def downgrade():
    op.drop_column('plan_items', 'video_url')
    op.drop_column('plan_items', 'image_url')
    op.drop_constraint('fk_workout_logs_user', 'workout_logs', type_='foreignkey')
    op.drop_constraint('fk_workout_plans_user', 'workout_plans', type_='foreignkey')
    op.drop_index('ix_measurements_user_created', table_name='measurements')
    op.alter_column('measurements', 'user_id', existing_type=sa.Integer(), nullable=True)
