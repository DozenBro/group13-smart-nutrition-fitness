from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from decimal import Decimal
from threading import Barrier
from types import SimpleNamespace

import pytest
from sqlalchemy import delete, func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from apps.api.core.database import SessionLocal
from apps.api.core.models import (
    Food, MealLog, MealPlan, MealPlanItem, WorkoutLog, PlanItem, WorkoutSession,
    WorkoutPlan, Exercise, ExerciseCategory,
)
from apps.api.main import app
from apps.api.nutrition.planner import SLOTS, select_meals
from apps.api.nutrition.seed_foods import planning_catalog, seed_foods
from apps.api.routine import get_today

PLAN = '/api/meal-plans'
BUDGET = {'preference': 'vegetarian', 'budget_vnd': 150000}


def candidate(key, slot, kcal, price=10000, tags='vegetarian'):
    return SimpleNamespace(id=key, meal_slot=slot, calories=Decimal(kcal), price_vnd=price,
                           preference_tags=tags, is_active=True, is_meal=True)


@pytest.mark.parametrize('dinner,valid', [('599.99', False), ('600', True), ('1000', True), ('1000.01', False)])
def test_calorie_boundaries_and_exact_budget(dinner, valid):
    foods = [candidate(1, 'breakfast', 500), candidate(2, 'lunch', 700), candidate(3, 'dinner', dinner)]
    assert bool(select_meals(foods, Decimal(2000), 30000, 'none')) == valid
    assert select_meals(foods, Decimal(2000), 29999, 'none') is None


def test_ranking_uses_distance_then_cost_then_ids_and_distinct_dishes():
    foods = [
        candidate(1, 'breakfast,lunch', 600), candidate(2, 'lunch', 700),
        candidate(3, 'dinner', 690, 1), candidate(4, 'dinner', 700, 12),
        candidate(6, 'dinner', 700, 10), candidate(5, 'dinner', 700, 10),
    ]
    result = select_meals(foods, Decimal(2000), 50000, 'none')
    assert [f.id for f in result] == [1, 2, 5]
    assert not select_meals([foods[0], foods[2]], Decimal(2000), 50000, 'none')


@pytest.mark.parametrize('reason', ['non-vegetarian', 'archived', 'ingredient'])
def test_exclude_ineligible_dishes(reason):
    pool = [candidate(i, slot, 600) for i, slot in enumerate(SLOTS)]
    if reason == 'non-vegetarian':
        pool[0].preference_tags = reason
    elif reason == 'archived':
        pool[0].is_active = False
    else:
        pool[0].is_meal = False
    assert select_meals(pool, Decimal(1800), 50000, 'vegetarian') is None


def test_catalog_sources_portions_and_preference_metadata():
    from apps.api.nutrition.foods import FoodInput
    rows = planning_catalog()
    assert len({r['name'] for r in rows}) == len(rows)
    meals = [r for r in rows if r['is_meal']]
    assert len(meals) >= 60
    assert len({tuple(sorted(r['name'].split(' + '))) for r in meals}) == len(meals)
    for row in rows:
        FoodInput(**row)
        if 'fdc_id=' in row['nutrition_source'] or 'mắm tôm/xì dầu' in row['name']:
            assert not row['is_meal']
            assert not {'vegetarian', 'vegan'}.intersection((row['preference_tags'] or '').split(','))
    assert sum('vegetarian' in (r['preference_tags'] or '').split(',') for r in meals) >= 24


@pytest.mark.parametrize('target', [Decimal('2875.25'), Decimal('3199.88')])
def test_high_energy_catalog_supports_two_distinct_days(target):
    foods = [SimpleNamespace(**row, id=i, is_active=True)
             for i, row in enumerate(planning_catalog(), 1)]
    yesterday = set()
    for _ in range(2):
        menu = select_meals(foods, target, 150000, 'none', yesterday=yesterday)
        assert menu is not None
        ids = {food.id for food in menu}
        assert len(ids) == 3 and ids.isdisjoint(yesterday)
        assert sum(food.price_vnd for food in menu) <= 150000
        assert abs(sum(food.calories for food in menu) - target) <= target / 10
        yesterday = ids


@pytest.fixture
def catalog(client):
    with SessionLocal.begin() as db:
        db.execute(delete(Food))
    seed_foods()
    yield
    with SessionLocal.begin() as db:
        for model in (MealLog, MealPlanItem, MealPlan, Food):
            db.execute(delete(model))


@pytest.fixture
def ready(catalog, client, member_headers):
    assert client.put('/api/profile', headers=member_headers, json={
        'age_years': 25, 'sex_for_equation': 'male', 'activity_level': 'moderately_active'
    }).is_success
    assert client.post('/api/measurements', headers=member_headers,
                       json={'weight_kg': 70, 'height_cm': 175}).status_code == 201
    return member_headers


def generate(client, headers):
    response = client.post(PLAN, headers=headers, json=BUDGET)
    assert response.status_code == 201, response.text
    return response.json()


def completion(item):
    return f"/api/meal-plan-items/{item['id']}/complete"


def test_requires_session_measurements_profile_and_valid_inputs(client, member_headers):
    assert client.get(PLAN).status_code == 401
    assert client.post(PLAN, json=BUDGET).status_code == 401
    assert client.post('/api/meal-plan-items/1/complete').status_code == 401
    for invalid in [{'budget_vnd': 0}, {'budget_vnd': 1.1}, {'budget_vnd': 2**31},
                    {'preference': 'vegan'}, {'target_kcal': 2000}, {'user_id': 2}]:
        assert client.post(PLAN, headers=member_headers, json=BUDGET | invalid).status_code == 422
    assert 'measurement' in client.post(PLAN, headers=member_headers, json=BUDGET).json()['detail']
    client.post('/api/measurements', headers=member_headers, json={'weight_kg': 70, 'height_cm': 175})
    assert 'profile' in client.post(PLAN, headers=member_headers, json=BUDGET).json()['detail']


def test_seeded_plan_totals_no_match_history_and_ownership(ready, client, admin_headers):
    plan = generate(client, ready)
    assert plan['target_kcal'] == 2594.31
    assert [i['slot'] for i in plan['items']] == list(SLOTS)
    assert len({i['food_id'] for i in plan['items']}) == 3
    assert plan['total_price_vnd'] == sum(i['price_vnd'] for i in plan['items']) <= 150000
    assert plan['total_kcal'] == sum(i['calories'] for i in plan['items'])
    assert .9 <= plan['total_kcal'] / plan['target_kcal'] <= 1.1
    assert client.get(PLAN, headers=admin_headers).json() == []
    path = f"{PLAN}/{plan['id']}"
    assert client.get(path, headers=admin_headers).status_code == 404
    first = plan['items'][0]
    assert client.post(completion(first), headers=admin_headers).status_code == 404
    result = client.post(PLAN, headers=ready, json=BUDGET | {'budget_vnd': 1})
    assert result.status_code == 200 and result.json()['status'] == 'no_match'
    assert client.get(PLAN, headers=ready).json() == [plan]
    with SessionLocal() as db:
        assert db.scalar(select(func.count(MealPlanItem.id))) == 3
        food = db.get(Food, first['food_id'])
        assert 'vegetarian' in food.preference_tags.split(',')
        from apps.api.nutrition.foods import FoodInput
        payload = FoodInput.model_validate(food, from_attributes=True).model_dump(mode='json')
    url = f"/api/foods/{first['food_id']}"
    payload.update(price_vnd=1, name='Edited test dish')
    assert client.put(url, headers=admin_headers, json=payload).status_code == 200
    assert client.delete(url, headers=admin_headers).status_code == 204
    assert seed_foods() == 0
    assert client.get(path, headers=ready).json() == plan


def test_simultaneous_completion_and_retries(ready, client):
    plan = generate(client, ready)
    url = completion(plan['items'][0])
    barrier = Barrier(2, timeout=10)

    def submit(_):
        barrier.wait()
        return client.post(url, headers=ready)

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(submit, range(2)))
    assert sorted(r.status_code for r in results) == [200, 201]
    assert sorted(r.json()['already_completed'] for r in results) == [False, True]
    assert client.post(url, headers=ready).status_code == 200
    with SessionLocal() as db:
        assert db.scalar(select(func.count(MealLog.item_id))) == 1
    assert client.get(PLAN, headers=ready).json()[0]['items'][0]['completed']


def test_replacement_rules_and_stale_plan(ready, client):
    old = generate(client, ready)
    current = generate(client, ready)
    assert {i['food_id'] for i in old['items']} != {i['food_id'] for i in current['items']}
    assert client.post(completion(old['items'][0]), headers=ready).status_code == 409
    for item in current['items'][:2]:
        assert client.post(completion(item), headers=ready).status_code == 201
        for preference in ('none', 'vegetarian'):
            result = client.post(PLAN, headers=ready, json={'preference': preference, 'budget_vnd': 200000})
            assert result.status_code == 409
        assert client.get(PLAN, headers=ready).json()[0]['id'] == current['id']
    done = client.post(completion(current['items'][2]), headers=ready).json()
    assert done['current_streak'] == 0 and not done['day_advanced']
    assert client.post(PLAN, headers=ready, json=BUDGET).status_code == 409
    history = client.get(PLAN, headers=ready).json()
    assert [row['id'] for row in history] == [current['id'], old['id']]
    assert all(item['completed'] for item in history[0]['items'])


def test_day_change_rejects_old_slots_and_never_repeats_yesterdays_menu(ready, client):
    day = date(2026, 11, 30)
    app.dependency_overrides[get_today] = lambda: day
    try:
        old = generate(client, ready)
        assert client.post(completion(old['items'][0]), headers=ready).status_code == 201
        day += timedelta(days=1)
        assert client.post(completion(old['items'][1]), headers=ready).status_code == 409
        first = client.post(PLAN, headers=ready, json=BUDGET | {'budget_vnd': 100000})
        assert first.json()['status'] == 'no_match'
        assert len(client.get(PLAN, headers=ready).json()) == 1
        newer = client.post(PLAN, headers=ready, json=BUDGET).json()
        assert newer['total_price_vnd'] <= BUDGET['budget_vnd']
        assert {i['food_id'] for i in old['items']}.isdisjoint(i['food_id'] for i in newer['items'])
        assert newer['service_date'] == day.isoformat()
    finally:
        app.dependency_overrides.pop(get_today, None)


def test_account_day_requires_all_meals_and_alternates_training_and_rest(ready, client, admin_headers):
    day = date(2026, 12, 7)
    app.dependency_overrides[get_today] = lambda: day
    try:
        exercises = [dict(name=f'Exercise {n}', category='Strength', equipment='none',
                          difficulty='beginner', instructions='Demo instructions', activity_unit='reps',
                          goal_tags=['maintenance'], source='fixture', review_status='approved') for n in range(5)]
        res = client.post('/api/admin/exercises/import', headers=admin_headers, json={'exercises': exercises})
        assert res.status_code == 200
        workout = client.post('/api/workout-plans', headers=ready, json={'goal': 'maintenance'}).json()
        session_id = workout['sessions'][0]['id']
        url = f'/api/workout-sessions/{session_id}/complete'
        next_url = f"/api/workout-sessions/{workout['sessions'][1]['id']}/complete"
        def status():
            return client.get('/api/streak', headers=ready).json()

        assert client.post(url, headers=ready).json()['current_streak'] == 0
        meal = generate(client, ready)
        for item in meal['items'][:2]:
            result = client.post(completion(item), headers=ready).json()
            assert result['current_streak'] == 0 and not result['day_advanced']
        last = completion(meal['items'][2])
        result = client.post(last, headers=ready).json()
        assert result['day_advanced'] and result['current_streak'] == 1
        assert status()['as_of'] == '2026-12-08' and status()['day_type'] == 'rest'
        assert status()['meals_completed'] == 0 and not status()['workout_completed']
        assert client.post(last, headers=ready).json()['day_advanced'] is False
        assert client.post(next_url, headers=ready).status_code == 409
        assert not client.get(PLAN, headers=ready).json()[0]['can_complete']
        other = client.get('/api/streak', headers=admin_headers).json()
        assert other['current_streak'] == 0 and other['as_of'] == '2026-12-07'
        rest = client.post(PLAN, headers=ready, json=BUDGET | {'budget_vnd': 200000}).json()
        for item in rest['items']:
            result = client.post(completion(item), headers=ready).json()
        assert result['day_advanced'] and result['current_streak'] == 2
        assert status()['day_type'] == 'training' and status()['as_of'] == '2026-12-09'
        third = generate(client, ready)
        for item in third['items']:
            assert not client.post(completion(item), headers=ready).json()['day_advanced']
        result = client.post(next_url, headers=ready).json()
        assert result['day_advanced'] and status()['current_streak'] == 3
        assert client.post(next_url, headers=ready).json()['already_completed']
        assert status()['current_streak'] == 3
        day += timedelta(days=4)
        assert status()['current_streak'] == 0
    finally:
        app.dependency_overrides.pop(get_today, None)
        with SessionLocal.begin() as db:
            for model in (WorkoutLog, PlanItem, WorkoutSession, WorkoutPlan, Exercise, ExerciseCategory):
                db.execute(delete(model))


def test_failed_transaction_does_not_count_meal(ready, client, monkeypatch):
    plan = generate(client, ready)
    url = completion(plan['items'][0])
    with monkeypatch.context() as patch:
        def fail_commit(session):
            raise SQLAlchemyError('Simulated write failure')
        patch.setattr(Session, 'commit', fail_commit)
        assert client.post(url, headers=ready).status_code == 503
    assert not client.get(PLAN, headers=ready).json()[0]['items'][0]['completed']
    assert client.get('/api/streak', headers=ready).json()['current_streak'] == 0
    assert client.post(url, headers=ready).status_code == 201


def test_two_tabs_finish_last_rest_day_meal_once(ready, client):
    day = date(2026, 11, 30)
    app.dependency_overrides[get_today] = lambda: day
    try:
        generate(client, ready)
        day += timedelta(days=1)
        rest = client.post(PLAN, headers=ready, json=BUDGET | {'budget_vnd': 200000}).json()
        for item in rest['items'][:2]:
            assert client.post(completion(item), headers=ready).status_code == 201
        barrier = Barrier(2, timeout=10)

        def finish(_):
            barrier.wait()
            return client.post(completion(rest['items'][2]), headers=ready)

        with ThreadPoolExecutor(max_workers=2) as pool:
            responses = list(pool.map(finish, range(2)))
        assert sorted(r.status_code for r in responses) == [200, 201]
        assert sorted(r.json()['day_advanced'] for r in responses) == [False, True]
        state = client.get('/api/streak', headers=ready).json()
        assert state['current_streak'] == 1 and state['routine_day'] == 3
        assert state['as_of'] == '2026-12-02' and state['meals_completed'] == 0
    finally:
        app.dependency_overrides.pop(get_today, None)


def test_finished_menu_stays_locked_until_daily_goals_are_met(ready, client):
    client.put('/api/profile', headers=ready, json={
        'age_years': 22, 'sex_for_equation': 'male', 'activity_level': 'sedentary',
    })
    client.post('/api/measurements', headers=ready, json={'height_cm': 178, 'weight_kg': 56})
    plan = generate(client, ready)
    assert plan['total_kcal'] == 1882
    for item in plan['items']:
        assert client.post(completion(item), headers=ready).status_code == 201
    for preference in ('none', 'vegetarian'):
        attempt = client.post(PLAN, headers=ready, json={'preference': preference, 'budget_vnd': 151000})
        assert attempt.status_code == 409
    state = client.get('/api/streak', headers=ready).json()
    assert state['current_streak'] == 0 and state['meals_completed'] == 3
    assert state['as_of'] == plan['service_date'] and not state['workout_completed']
    [saved] = client.get(PLAN, headers=ready).json()
    assert saved['id'] == plan['id'] and saved['can_complete']
    assert sum(i['calories'] for i in saved['items'] if i['completed']) == 1882
