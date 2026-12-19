import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete

from apps.api.core.database import SessionLocal, engine
from apps.api.core.models import MealLog, MealPlanItem, MealPlan, Measurement, Profile, Session as AuthSession, User
from apps.api.main import app


@pytest.fixture(scope='session', autouse=True)
def require_test_database():
    # Guard module-specific cleanup fixtures before any of them can clear a table.
    test_url = os.environ.get('TEST_DATABASE_URL', '')
    if (
        engine.url.database != 'fitness_test'
        or not test_url.endswith('/fitness_test')
        or os.environ.get('DATABASE_URL') != test_url
    ):
        pytest.exit('Run tests with manage.py test using the isolated fitness_test database.', returncode=2)


@pytest.fixture
def client():
    with SessionLocal() as s:
        for model in (MealLog, MealPlanItem, MealPlan):
            s.execute(delete(model))
        s.execute(delete(Measurement))
        s.execute(delete(Profile))
        s.execute(delete(AuthSession))
        s.execute(delete(User))
        s.commit()
    with TestClient(app) as c:
        yield c


@pytest.fixture
def member_headers(client):
    email = 'member-fixture@example.com'
    password = 'MemberFixture123!'
    client.post('/api/auth/register', json={'email': email, 'password': password})
    token = client.post(
        '/api/auth/login', json={'email': email, 'password': password}
    ).json()['token']
    return {'Authorization': f'Bearer {token}'}


@pytest.fixture
def admin_headers(client):
    from sqlalchemy import update

    from apps.api.core.database import SessionLocal
    from apps.api.core.models import User

    email = 'admin-fixture@example.com'
    password = 'AdminFixture123!'
    r = client.post('/api/auth/register', json={'email': email, 'password': password})
    assert r.status_code == 201, r.text
    user_id = r.json()['id']

    with SessionLocal() as s:
        s.execute(update(User).where(User.id == user_id).values(role='admin'))
        s.commit()

    token = client.post(
        '/api/auth/login', json={'email': email, 'password': password}
    ).json()['token']
    return {'Authorization': f'Bearer {token}'}