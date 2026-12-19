import os

from alembic import context
from sqlalchemy import create_engine

from apps.api.core.database import Base
from apps.api.core.models import Measurement


with create_engine(os.environ['DATABASE_URL']).connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()

