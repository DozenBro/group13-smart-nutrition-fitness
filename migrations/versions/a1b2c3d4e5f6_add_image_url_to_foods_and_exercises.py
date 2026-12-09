"""add image_url to foods and exercises

Revision ID: a1b2c3d4e5f6
Revises: 3df7e9b8317c
Create Date: 2026-12-09 13:58:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, Sequence[str], None] = '3df7e9b8317c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add optional image_url column to foods and exercises."""
    op.add_column('foods', sa.Column('image_url', sa.String(length=500), nullable=True))
    op.add_column('exercises', sa.Column('image_url', sa.String(length=500), nullable=True))


def downgrade() -> None:
    """Remove image_url column from foods and exercises."""
    op.drop_column('exercises', 'image_url')
    op.drop_column('foods', 'image_url')
