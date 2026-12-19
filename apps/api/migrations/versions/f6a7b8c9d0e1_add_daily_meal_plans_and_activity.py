"""add daily meal plans and activity

Revision ID: f6a7b8c9d0e1
Revises: e5f6a7b8c9d0
Create Date: 2026-12-19 16:06:58.099911

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'f6a7b8c9d0e1'
down_revision: Union[str, Sequence[str], None] = 'e5f6a7b8c9d0'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table('meal_plans',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('service_date', sa.Date(), nullable=False),
        sa.Column('target_kcal', sa.Numeric(precision=9, scale=2), nullable=False),
        sa.Column('budget_vnd', sa.Integer(), nullable=False),
        sa.Column('preference', sa.String(length=20), nullable=False),
        sa.Column('tolerance_pct', sa.Integer(), nullable=False),
        sa.Column('rule_version', sa.String(length=40), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.CheckConstraint('target_kcal > 0 AND budget_vnd > 0', name='meal_target_valid'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_meal_owner_date', 'meal_plans', ['user_id', 'service_date', 'id'], unique=False)
    op.create_table('meal_plan_items',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('plan_id', sa.Integer(), nullable=False),
        sa.Column('food_id', sa.Integer(), nullable=False),
        sa.Column('slot', sa.String(length=12), nullable=False),
        sa.Column('food_name', sa.String(length=150), nullable=False),
        sa.Column('quantity', sa.Integer(), nullable=False),
        sa.Column('portion_desc', sa.String(length=100), nullable=False),
        sa.Column('price_vnd', sa.Integer(), nullable=False),
        sa.Column('calories', sa.Numeric(precision=7, scale=2), nullable=False),
        sa.Column('protein_g', sa.Numeric(precision=6, scale=2), nullable=False),
        sa.Column('carbs_g', sa.Numeric(precision=6, scale=2), nullable=False),
        sa.Column('fat_g', sa.Numeric(precision=6, scale=2), nullable=False),
        sa.Column('nutrition_source', sa.String(length=255), nullable=False),
        sa.Column('price_source', sa.String(length=255), nullable=False),
        sa.Column('image_url', sa.Text(), nullable=True),
        sa.CheckConstraint("slot IN ('breakfast','lunch','dinner')", name='meal_slot_valid'),
        sa.CheckConstraint('quantity = 1 AND price_vnd >= 0 AND calories > 0', name='meal_portion_valid'),
        sa.ForeignKeyConstraint(['food_id'], ['foods.id'], ),
        sa.ForeignKeyConstraint(['plan_id'], ['meal_plans.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('plan_id', 'food_id', name='uq_meal_plan_food'),
        sa.UniqueConstraint('plan_id', 'slot', name='uq_meal_plan_slot')
    )
    op.create_table('meal_logs',
        sa.Column('item_id', sa.Integer(), nullable=False),
        sa.Column('activity_date', sa.Date(), nullable=False),
        sa.Column('completed_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['item_id'], ['meal_plan_items.id'], ),
        sa.PrimaryKeyConstraint('item_id')
    )
    op.add_column('foods', sa.Column('seed_name', sa.String(length=150), nullable=True))
    op.add_column('foods', sa.Column('is_meal', sa.Boolean(), server_default=sa.text('true'), nullable=False))
    op.create_unique_constraint('uq_food_seed_name', 'foods', ['seed_name'])


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_constraint('uq_food_seed_name', 'foods', type_='unique')
    op.drop_column('foods', 'is_meal')
    op.drop_column('foods', 'seed_name')
    op.drop_table('meal_logs')
    op.drop_table('meal_plan_items')
    op.drop_index('ix_meal_owner_date', table_name='meal_plans')
    op.drop_table('meal_plans')
