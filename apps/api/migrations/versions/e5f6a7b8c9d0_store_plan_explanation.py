"""Keep the workout template description and selection rule used at creation."""

from alembic import op
import sqlalchemy as sa


revision = 'e5f6a7b8c9d0'
down_revision = 'd4e5f6a7b8c9'
branch_labels = None
depends_on = None


def upgrade():
    # Older plans have saved sessions but no reliable record of the rule text.
    op.add_column('workout_plans', sa.Column('template_description', sa.Text(), nullable=True))
    op.add_column('workout_plans', sa.Column('selection_rule', sa.Text(), nullable=True))


def downgrade():
    op.drop_column('workout_plans', 'selection_rule')
    op.drop_column('workout_plans', 'template_description')
