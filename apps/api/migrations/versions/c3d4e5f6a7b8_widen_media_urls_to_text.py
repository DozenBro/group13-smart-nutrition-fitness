"""widen media urls to text

Revision ID: c3d4e5f6a7b8
Revises: b2c3d4e5f6a7
Create Date: 2026-12-09 23:03:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c3d4e5f6a7b8'
down_revision: Union[str, Sequence[str], None] = 'b2c3d4e5f6a7'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Allow long URLs in foods.image_url, exercises.image_url, and exercises.video_url."""
    op.alter_column('foods', 'image_url', existing_type=sa.String(length=500), type_=sa.Text(), existing_nullable=True)
    op.alter_column('exercises', 'image_url', existing_type=sa.String(length=500), type_=sa.Text(), existing_nullable=True)
    op.alter_column('exercises', 'video_url', existing_type=sa.String(length=500), type_=sa.Text(), existing_nullable=True)


def downgrade() -> None:
    """Revert media URL columns back to VARCHAR(500)."""
    op.alter_column('exercises', 'video_url', existing_type=sa.Text(), type_=sa.String(length=500), existing_nullable=True)
    op.alter_column('exercises', 'image_url', existing_type=sa.Text(), type_=sa.String(length=500), existing_nullable=True)
    op.alter_column('foods', 'image_url', existing_type=sa.Text(), type_=sa.String(length=500), existing_nullable=True)
