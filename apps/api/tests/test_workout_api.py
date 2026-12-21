import json
from dataclasses import replace
from datetime import date, datetime, timedelta, timezone
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, sessionmaker

import manage
from apps.api.core import database
from apps.api.core.database import Base, engine, get_session
from apps.api.core.dependencies import hash_token
from apps.api.core.models import Session as AuthSession, User, WorkoutLog, WorkoutPlan
from apps.api.main import app
from apps.api.routine import get_today
from apps.api.workouts import routes as workout_api

MEMBER = {'Authorization': 'Bearer member-fixture'}
OTHER = {'Authorization': 'Bearer other-fixture'}
ADMIN = {'Authorization': 'Bearer admin-fixture'}
START = date(2026, 11, 20)


def exercise_payload(i: int, **overrides) -> dict:
    payload = {
        'name': f'Exercise {i:02d}', 'category': ['Strength', 'Cardio', 'Core'][i % 3],
        'equipment': 'none', 'difficulty': 'beginner', 'instructions': 'Do it carefully.',
        'activity_unit': 'seconds' if i % 2 else 'reps',
        'goal_tags': ['weight_loss', 'muscle_gain', 'maintenance'],
        'source': 'unit test', 'review_status': 'approved',
    }
    payload.update(overrides)
    return payload


@pytest.fixture
def factory():
    assert engine.url.database == 'fitness_test'
    with engine.connect() as connection:
        transaction = connection.begin()
        try:
            schema = 'workout_test_' + uuid4().hex
            connection.exec_driver_sql(f'CREATE SCHEMA {schema}')
            connection.exec_driver_sql(f'SET LOCAL search_path TO {schema}')
            Base.metadata.create_all(connection)
            yield sessionmaker(bind=connection, join_transaction_mode='create_savepoint')
        finally:
            transaction.rollback()


@pytest.fixture
def client(factory):
    with factory.begin() as session:
        for label, role in [('member', 'member'), ('other', 'member'), ('admin', 'admin')]:
            user = User(email=f'{label}@example.test', password_hash='unused', role=role)
            session.add(user)
            session.flush()
            session.add(AuthSession(user_id=user.id, token_hash=hash_token(f'{label}-fixture'),
                                    expires_at=datetime.now(timezone.utc) + timedelta(days=1)))
    clock = {'today': START}

    def override_session():
        with factory() as session:
            yield session

    app.dependency_overrides[get_session] = override_session
    app.dependency_overrides[get_today] = lambda: clock['today']
    with TestClient(app) as test_client:
        test_client.clock = clock
        test_client.factory = factory
        yield test_client
    app.dependency_overrides.pop(get_session, None)
    app.dependency_overrides.pop(get_today, None)


def seed(client, count=12):
    response = client.post('/api/admin/exercises/import', headers=ADMIN,
                           json={'exercises': [exercise_payload(i) for i in range(count)]})
    assert response.status_code == 200, response.text
    return response.json()


def make_plan(client, goal='weight_loss', headers=MEMBER):
    response = client.post('/api/workout-plans', headers=headers, json={'goal': goal})
    assert response.status_code == 201, response.text
    return response.json()


def next_day(client, days=1):
    client.clock['today'] += timedelta(days=days)


def first_session_id(plan, index=0):
    return plan['sessions'][index]['id']


def complete(client, session_id, headers=MEMBER):
    return client.post(f'/api/workout-sessions/{session_id}/complete', headers=headers)


def log_count(client):
    with client.factory() as session:
        return session.scalar(select(func.count()).select_from(WorkoutLog))


def test_authentication_is_required(client):
    assert client.get('/api/exercises').status_code == 401


def test_member_cannot_use_admin_apis(client):
    assert client.post('/api/admin/exercise-categories', headers=MEMBER, json={'name': 'Cardio'}).status_code == 403
    assert client.post('/api/admin/exercises', headers=MEMBER, json=exercise_payload(0)).status_code == 403
    assert client.get('/api/admin/exercises', headers=MEMBER).status_code == 403
    assert client.post('/api/admin/exercises/import', headers=MEMBER, json={'exercises': [exercise_payload(0)]}).status_code == 403


def test_admin_category_and_exercise_crud(client):
    category = client.post('/api/admin/exercise-categories', headers=ADMIN, json={'name': 'Cardio'})
    assert category.status_code == 201
    assert client.post('/api/admin/exercise-categories', headers=ADMIN, json={'name': 'Cardio'}).status_code == 409

    created = client.post('/api/admin/exercises', headers=ADMIN, json=exercise_payload(0, category='Cardio'))
    assert created.status_code == 201
    exercise_id = created.json()['id']
    assert client.post('/api/admin/exercises', headers=ADMIN, json=exercise_payload(0, category='Cardio')).status_code == 409

    updated = client.put(f'/api/admin/exercises/{exercise_id}', headers=ADMIN, json=exercise_payload(0, category='Cardio', difficulty='advanced'))
    assert updated.status_code == 200 and updated.json()['difficulty'] == 'advanced'

    assert client.delete(f'/api/admin/exercises/{exercise_id}', headers=ADMIN).status_code == 204
    assert client.get('/api/exercises', headers=MEMBER).json() == []
    archived = client.get('/api/admin/exercises?include_archived=true', headers=ADMIN).json()
    assert [e['is_active'] for e in archived] == [False]


def test_exercise_validation(client):
    client.post('/api/admin/exercise-categories', headers=ADMIN, json={'name': 'Cardio'})
    assert client.post('/api/admin/exercises', headers=ADMIN, json=exercise_payload(0, category='Nope')).status_code == 422
    for bad in ({'difficulty': 'impossible'}, {'goal_tags': []}, {'activity_unit': 'miles'}, {'name': '   '}):
        assert client.post('/api/admin/exercises', headers=ADMIN, json=exercise_payload(0, category='Cardio', **bad)).status_code == 422


def test_category_with_active_exercises_cannot_be_archived(client):
    seed(client, 3)
    categories = client.get('/api/exercise-categories', headers=MEMBER).json()
    assert client.delete(f'/api/admin/exercise-categories/{categories[0]["id"]}', headers=ADMIN).status_code == 409


def test_seed_import_is_repeatable(client):
    assert seed(client) == {'created': 12, 'skipped': 0}
    assert seed(client) == {'created': 0, 'skipped': 12}
    assert len(client.get('/api/exercises', headers=MEMBER).json()) == 12


def test_startup_preserves_catalog_edits_and_repairs_missing_media(client, tmp_path, monkeypatch):
    monkeypatch.setattr(database, 'SessionLocal', client.factory)
    monkeypatch.setattr(manage, 'ROOT', tmp_path)
    data = tmp_path / 'data'
    data.mkdir()
    sample = exercise_payload(0, image_url='https://example.com/sample.jpg')
    second = exercise_payload(1, video_url='https://example.com/sample.mp4')
    path = data / 'exercises_seed.json'
    path.write_text(json.dumps({'exercises': [sample, second]}), encoding='utf-8')
    manage.sync_catalog_seed()
    rows = client.get('/api/admin/exercises', headers=ADMIN).json()
    assert len(rows) == 2
    renamed = {**sample, 'name': 'Custom name'}
    assert client.put(f'/api/admin/exercises/{rows[0]["id"]}', headers=ADMIN, json=renamed).is_success
    category = next(c for c in client.get('/api/exercise-categories', headers=MEMBER).json()
                    if c['name'] == sample['category'])
    assert client.put(f'/api/admin/exercise-categories/{category["id"]}', headers=ADMIN,
                      json={'name': 'Custom category'}).is_success
    second['image_url'] = 'https://example.com/added.jpg'
    path.write_text(json.dumps({'exercises': [sample, second]}), encoding='utf-8')
    manage.sync_catalog_seed()
    rows = client.get('/api/admin/exercises', headers=ADMIN).json()
    assert {r['name'] for r in rows} == {'Custom name', second['name']}
    assert next(r for r in rows if r['name'] == second['name'])['image_url'] == second['image_url']
    assert len(client.get('/api/exercise-categories', headers=MEMBER).json()) == 2
    manage.sync_catalog_seed(fill_missing_exercises=True)
    assert len(client.get('/api/admin/exercises', headers=ADMIN).json()) == 3


def test_batch_import_rejects_archived_category_without_partial_writes(client):
    category = client.post('/api/admin/exercise-categories', headers=ADMIN, json={'name': 'Cardio'})
    category_id = category.json()['id']
    assert client.delete(f'/api/admin/exercise-categories/{category_id}', headers=ADMIN).status_code == 204

    response = client.post('/api/admin/exercises/import', headers=ADMIN, json={
        'exercises': [exercise_payload(0, category='Strength'), exercise_payload(1, category='Cardio')],
    })
    assert response.status_code == 422
    assert 'Cardio' in response.json()['detail']
    assert client.get('/api/admin/exercises', headers=ADMIN).json() == []
    assert client.get('/api/exercise-categories', headers=MEMBER).json() == []


def test_members_only_see_approved_exercises(client):
    client.post('/api/admin/exercises/import', headers=ADMIN, json={'exercises': [
        exercise_payload(0), exercise_payload(1, review_status='pending')]})
    assert [e['name'] for e in client.get('/api/exercises', headers=MEMBER).json()] == ['Exercise 00']


@pytest.mark.parametrize('goal,sessions', [('weight_loss', 4), ('muscle_gain', 4), ('maintenance', 3)])
def test_each_goal_creates_a_valid_plan(client, goal, sessions):
    seed(client)
    plan = make_plan(client, goal)
    assert plan['goal'] == goal and plan['status'] == 'active' and len(plan['sessions']) == sessions
    for session in plan['sessions']:
        assert session['items'] and session['completed'] is False
        for item in session['items']:
            assert item['sets'] > 0 and (item['reps'] is None) != (item['duration_seconds'] is None)


def test_invalid_or_missing_goal_is_rejected(client):
    seed(client)
    for body in ({'goal': 'get_huge'}, {}, {'goal': ''}, {'goal': 'weight_loss', 'extra': 1}):
        assert client.post('/api/workout-plans', headers=MEMBER, json=body).status_code == 422


def test_insufficient_exercises_gives_clear_message(client):
    seed(client, 3)
    response = client.post('/api/workout-plans', headers=MEMBER, json={'goal': 'muscle_gain'})
    assert response.status_code == 422 and 'Not enough approved exercises' in response.json()['detail']


def test_plan_is_saved_and_readable_after_refresh(client):
    seed(client)
    created = make_plan(client)
    current = client.get('/api/workout-plans/current', headers=MEMBER).json()
    assert current == client.get(f'/api/workout-plans/{created["id"]}', headers=MEMBER).json()
    assert current['sessions'] == created['sessions']


def test_only_the_owner_can_read_a_plan(client):
    seed(client)
    plan = make_plan(client)
    assert client.get(f'/api/workout-plans/{plan["id"]}', headers=OTHER).status_code == 404
    assert client.get('/api/workout-plans/current', headers=OTHER).status_code == 404


def test_new_plan_archives_the_previous_one(client):
    seed(client)
    first = make_plan(client, 'weight_loss')
    second = make_plan(client, 'maintenance')
    assert client.get('/api/workout-plans/current', headers=MEMBER).json()['id'] == second['id']
    assert client.get(f'/api/workout-plans/{first["id"]}', headers=MEMBER).json()['status'] == 'archived'


def test_catalog_edits_do_not_change_existing_plans(client):
    exercises = [exercise_payload(i, image_url='https://example.com/original.jpg',
                                  video_url='https://example.com/original.mp4') for i in range(6)]
    assert client.post('/api/admin/exercises/import', headers=ADMIN, json={'exercises': exercises}).is_success
    plan = make_plan(client)
    item = plan['sessions'][0]['items'][0]
    exercise = next(e for e in client.get('/api/admin/exercises', headers=ADMIN).json() if e['id'] == item['exercise_id'])
    renamed = {**exercise_payload(0), 'name': 'Renamed exercise', 'category': exercise['category']}
    assert client.put(f'/api/admin/exercises/{exercise["id"]}', headers=ADMIN, json=renamed).status_code == 200
    client.delete(f'/api/admin/exercises/{exercise["id"]}', headers=ADMIN)
    after = client.get('/api/workout-plans/current', headers=MEMBER).json()
    assert item['image_url'] == 'https://example.com/original.jpg'
    assert item['video_url'] == 'https://example.com/original.mp4'
    assert after['sessions'][0]['items'][0] == item


def test_saved_plan_keeps_its_explanation_after_rule_change(client, monkeypatch):
    seed(client)
    original = make_plan(client, 'maintenance')
    template = workout_api.TEMPLATES['maintenance']
    monkeypatch.setitem(workout_api.TEMPLATES, 'maintenance',
                        replace(template, description='Revised template'))
    monkeypatch.setattr(workout_api, 'SELECTION_RULE', 'New selection rule')
    new_plan = make_plan(client, 'maintenance')
    assert new_plan['template'] == 'Revised template'
    assert new_plan['selection_rule'] == 'New selection rule'
    previous = client.get(f"/api/workout-plans/{original['id']}", headers=MEMBER).json()
    assert previous['status'] == 'archived'
    assert previous['template'] == original['template']
    assert previous['selection_rule'] == original['selection_rule']


def test_legacy_plan_reports_saved_sessions_without_guessing_old_rule(client):
    seed(client)
    plan = make_plan(client, 'maintenance')
    with client.factory.begin() as session:
        row = session.get(WorkoutPlan, plan['id'])
        row.template_description = None
        row.selection_rule = None
    current = client.get('/api/workout-plans/current', headers=MEMBER).json()
    assert current['template'] == '3 saved sessions'
    assert current['selection_rule'] == 'The original selection rule was not recorded.'
    assert current['sessions'] == plan['sessions']


def test_completion_is_saved_and_persists(client):
    seed(client)
    plan = make_plan(client)
    response = complete(client, first_session_id(plan))
    assert response.status_code == 201
    body = response.json()
    assert body['already_completed'] is False and body['current_streak'] == 0 and body['activity_date'] == START.isoformat()
    refreshed = client.get('/api/workout-plans/current', headers=MEMBER).json()
    assert [s['completed'] for s in refreshed['sessions']] == [True, False, False, False]


def test_repeat_completion_creates_one_log(client):
    seed(client)
    session_id = first_session_id(make_plan(client))
    first, second, third = (complete(client, session_id) for _ in range(3))
    assert (first.status_code, second.status_code, third.status_code) == (201, 200, 200)
    assert second.json()['already_completed'] is True and second.json()['current_streak'] == 0
    assert log_count(client) == 1


def test_only_the_owner_can_complete_a_session(client):
    seed(client)
    session_id = first_session_id(make_plan(client))
    assert complete(client, session_id, headers=OTHER).status_code == 404
    assert complete(client, 99999).status_code == 404
    assert log_count(client) == 0


def test_cannot_complete_a_session_of_a_replaced_plan(client):
    seed(client)
    old_session = first_session_id(make_plan(client, 'weight_loss'))
    make_plan(client, 'maintenance')
    assert complete(client, old_session).status_code == 409
    assert log_count(client) == 0


def test_save_failure_is_not_reported_as_success(client, monkeypatch):
    seed(client)
    session_id = first_session_id(make_plan(client))

    def broken_commit(self):
        raise OperationalError('COMMIT', {}, Exception('db down'))

    monkeypatch.setattr(Session, 'commit', broken_commit)
    assert complete(client, session_id).status_code == 503
    monkeypatch.undo()
    assert log_count(client) == 0 and client.get('/api/streak', headers=MEMBER).json()['current_streak'] == 0


def test_streak_before_any_activity_is_zero(client):
    result = client.get('/api/streak', headers=MEMBER).json()
    assert result['current_streak'] == 0 and not result['active_today']
    assert result['as_of'] == START.isoformat() and result['day_type'] == 'training'
    assert result['last_active_date'] is None


def test_only_next_session_once_even_after_goal_change(client):
    seed(client)
    plan = make_plan(client)
    assert complete(client, first_session_id(plan, 1)).status_code == 409
    assert complete(client, first_session_id(plan)).status_code == 201
    assert complete(client, first_session_id(plan, 1)).status_code == 409
    replacement = make_plan(client, 'muscle_gain')
    assert complete(client, first_session_id(replacement)).status_code == 409
    assert log_count(client) == 1
    next_day(client)
    assert complete(client, first_session_id(replacement)).status_code == 409
    next_day(client)
    assert complete(client, first_session_id(replacement)).status_code == 201


def test_workout_is_private_and_cannot_earn_a_day_alone(client):
    seed(client)
    complete(client, first_session_id(make_plan(client)))
    result = client.get('/api/streak', headers=MEMBER).json()
    assert result['current_streak'] == 0 and result['workout_completed']
    assert not client.get('/api/streak', headers=OTHER).json()['workout_completed']


def test_rest_after_day_seven_and_dated_logs(client):
    seed(client)
    plan = make_plan(client)
    for index in range(4):
        assert complete(client, first_session_id(plan, index)).status_code == 201
        next_day(client, 2 if index < 3 else 1)
    with client.factory() as session:
        dates = set(session.scalars(select(WorkoutLog.activity_date)))
    assert dates == {START + timedelta(days=i) for i in (0, 2, 4, 6)}
    assert client.get('/api/streak', headers=MEMBER).json()['day_type'] == 'rest'
    assert complete(client, first_session_id(make_plan(client))).status_code == 409


def test_goal_filter_applies_before_limit(client):
    payload = [exercise_payload(0, goal_tags=['maintenance']), exercise_payload(1), exercise_payload(2)]
    assert client.post('/api/admin/exercises/import', headers=ADMIN, json={'exercises': payload}).status_code == 200
    response = client.get('/api/exercises?goal=weight_loss&limit=1', headers=MEMBER)
    assert response.status_code == 200
    assert [row['name'] for row in response.json()] == ['Exercise 01']


def test_logout_removes_workout_access(client):
    assert client.post('/api/auth/logout', headers=MEMBER).is_success
    assert client.get('/api/streak', headers=MEMBER).status_code == 401


def test_shipped_catalog_templates_without_profile(client):
    catalog = json.loads((manage.ROOT / 'data/exercises_seed.json').read_text(encoding='utf-8-sig'))
    response = client.post('/api/admin/exercises/import', headers=ADMIN, json=catalog)
    assert response.status_code == 200, response.text
    rows = client.get('/api/admin/exercises?limit=200', headers=ADMIN).json()
    exercises = {row['id']: row for row in rows}
    assert len(exercises) == len(catalog['exercises'])
    # The member fixture has no profile. Expectations come from SC-201, independent of the planner.
    for goal, days, size, sets, reps, seconds, rest in [
        ('weight_loss', 4, 5, 3, 15, 40, 30),
        ('muscle_gain', 4, 6, 4, 8, 30, 90),
        ('maintenance', 3, 5, 3, 12, 30, 60),
    ]:
        plan = make_plan(client, goal)
        assert len(plan['sessions']) == days
        for day in plan['sessions']:
            assert len(day['items']) == len({item['exercise_id'] for item in day['items']}) == size
            for item in day['items']:
                exercise = exercises[item['exercise_id']]
                assert exercise['is_active'] and exercise['review_status'] == 'approved'
                assert goal in exercise['goal_tags']
                assert (item['sets'], item['rest_seconds']) == (sets, rest)
                expected = (reps, None) if exercise['activity_unit'] == 'reps' else (None, seconds)
                assert (item['reps'], item['duration_seconds']) == expected
