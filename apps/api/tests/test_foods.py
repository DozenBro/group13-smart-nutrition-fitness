import pytest
from sqlalchemy import delete

from apps.api.core.database import SessionLocal
from apps.api.core.models import Food
from apps.api.nutrition.seed_foods import planning_catalog, seed_foods


@pytest.fixture(autouse=True)
def clean_foods_table():
    with SessionLocal() as db:
        db.execute(delete(Food))
        db.commit()
    yield
    with SessionLocal() as db:
        db.execute(delete(Food))
        db.commit()


def sample_payload(**overrides):
    data = {
        'name': 'Bún chả Hà Nội (Hanoi Grilled Pork Noodles)',
        'portion_desc': '1 standard serving (~400g)',
        'calories': 520.0,
        'protein_g': 26.0,
        'carbs_g': 64.0,
        'fat_g': 17.5,
        'price_vnd': 45000,
        'meal_slot': 'lunch,dinner',
        'preference_tags': 'traditional',
        'nutrition_source': 'Vietnam National Institute of Nutrition (NIN)',
        'price_source': 'Hanoi local restaurant 2026',
    }
    data.update(overrides)
    return data


def test_create_and_list_foods(client, admin_headers):
    res = client.post('/api/foods', headers=admin_headers, json=sample_payload())
    assert res.status_code == 201
    created = res.json()
    assert created['name'] == 'Bún chả Hà Nội (Hanoi Grilled Pork Noodles)'
    assert created['is_active'] is True

    list_res = client.get('/api/foods')
    assert list_res.status_code == 200
    items = list_res.json()
    assert len(items) == 1
    assert items[0]['id'] == created['id']


def test_duplicate_food_name_rejected(client, admin_headers):
    payload = sample_payload()
    assert client.post('/api/foods', headers=admin_headers, json=payload).status_code == 201
    dup_res = client.post('/api/foods', headers=admin_headers, json=payload)
    assert dup_res.status_code == 409


def test_filter_foods_by_slot_price_and_tag(client, admin_headers):
    client.post('/api/foods', headers=admin_headers, json=sample_payload(
        name='Bánh mì trứng (Egg Banh Mi)',
        price_vnd=20000,
        meal_slot='breakfast,snack',
        preference_tags='vegetarian,budget',
    ))
    client.post('/api/foods', headers=admin_headers, json=sample_payload(
        name='Cơm tấm sườn (Broken Rice with Pork)',
        price_vnd=50000,
        meal_slot='lunch,dinner',
        preference_tags='high-calorie',
    ))

    res = client.get('/api/foods', params={
        'meal_slot': 'breakfast',
        'max_price_vnd': 25000,
        'tag': 'budget',
    })
    assert res.status_code == 200
    items = res.json()
    assert len(items) == 1
    assert items[0]['name'] == 'Bánh mì trứng (Egg Banh Mi)'


def test_deactivate_food_hides_from_list_but_preserves_row(client, admin_headers):
    created = client.post('/api/foods', headers=admin_headers, json=sample_payload()).json()
    food_id = created['id']

    del_res = client.delete(f'/api/foods/{food_id}', headers=admin_headers)
    assert del_res.status_code == 204

    assert client.get('/api/foods').json() == []
    assert client.delete(f'/api/foods/{food_id}', headers=admin_headers).status_code == 404

    with SessionLocal() as db:
        row = db.get(Food, food_id)
        assert row is not None
        assert row.is_active is False


def test_seed_foods_is_idempotent():
    expected_count = len(planning_catalog())
    first_added = seed_foods()
    second_added = seed_foods()

    assert expected_count >= 60
    assert first_added == expected_count
    assert second_added == 0


def test_admin_permissions_validation_and_archival(client, member_headers, admin_headers):
    body = sample_payload()
    for headers, status in [({}, 401), (member_headers, 403)]:
        assert client.post('/api/foods', headers=headers, json=body).status_code == status
        assert client.put('/api/foods/1', headers=headers, json=body).status_code == status
        assert client.delete('/api/foods/1', headers=headers).status_code == status
    for field, value in [('price_vnd', 2**31), ('price_vnd', -1), ('price_vnd', 1.5),
                         ('portion_desc', '  '), ('calories', -1), ('fat_g', -1),
                         ('meal_slot', 'midnight'), ('nutrition_source', ''), ('price_source', '')]:
        assert client.post('/api/foods', headers=admin_headers, json=body | {field: value}).status_code == 422


def test_exact_tag_and_stable_pages(client, admin_headers):
    for name, tag in [('A', 'non-vegetarian'), ('B', 'vegetarian, budget'), ('C', 'other')]:
        payload = sample_payload(name=name, preference_tags=tag)
        assert client.post('/api/foods', headers=admin_headers, json=payload).status_code == 201
    assert [f['name'] for f in client.get('/api/foods?tag=vegetarian').json()] == ['B']
    assert [f['name'] for f in client.get('/api/foods?limit=1&offset=1').json()] == ['B']
    assert client.get('/api/foods?meal_slot=lun').json() == []
    assert client.get('/api/foods?tag=%25').json() == []
