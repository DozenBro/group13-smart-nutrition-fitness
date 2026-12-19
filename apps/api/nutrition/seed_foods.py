import csv
import json
from decimal import Decimal
from pathlib import Path

from sqlalchemy import select

from apps.api.core.database import SessionLocal
from apps.api.core.models import Food

DEFAULT_CSV_PATH = Path(__file__).resolve().parents[3] / 'data' / 'vietnamese_foods.csv'
NUTRIENTS = ('calories', 'protein_g', 'carbs_g', 'fat_g')


def load_foods_from_csv(csv_path: Path = DEFAULT_CSV_PATH) -> list[dict]:
    with csv_path.open(encoding='utf-8-sig', newline='') as f:
        items = []
        for row in csv.DictReader(f):
            item = {key: value.strip() for key, value in row.items() if value is not None}
            for key in NUTRIENTS:
                item[key] = Decimal(item[key])
            item['price_vnd'] = int(item['price_vnd'])
            item['image_url'] = item.get('image_url') or None
            item['preference_tags'] = item.get('preference_tags') or None
            items.append(item)
    return items


def planning_catalog(csv_path: Path = DEFAULT_CSV_PATH):
    foods = load_foods_from_csv(csv_path)
    portions = csv_path.with_name('meal_portions.json')
    if not portions.exists():
        return foods
    menu = json.loads(portions.read_text(encoding='utf-8'))
    by_name = {food['name'].split(' (')[0]: food for food in foods}
    for food in foods:
        food['is_meal'] = food['name'].split(' (')[0] in menu['main_dishes']
    for meal in menu['sets']:
        # Repeated ingredients deliberately count twice (e.g. two rice bowls).
        names = meal['components']
        parts = [by_name[name] for name in names]
        vegetarian = all('vegetarian' in (p['preference_tags'] or '').split(',') for p in parts)
        foods.append({
            'name': ' + '.join(dict.fromkeys(names)),
            'portion_desc': meal['portion_desc'], 'meal_slot': meal['meal_slot'],
            **{key: sum(p[key] for p in parts) for key in NUTRIENTS},
            'price_vnd': sum(p['price_vnd'] for p in parts),
            'nutrition_source': 'Sum of catalog portions: ' + ' + '.join(names),
            'price_source': 'Estimated sum of local catalog prices (VND, 2026)',
            'preference_tags': 'vegetarian' if vegetarian else None,
            'image_url': parts[0]['image_url'], 'is_meal': True,
        })
    return foods


def sync_foods(session, csv_path=DEFAULT_CSV_PATH):
    existing = session.scalars(select(Food)).all()
    by_name = {row.name: row for row in existing}
    known_seeds = {row.seed_name for row in existing if row.seed_name}
    added = 0
    for item in planning_catalog(csv_path):
        name = item['name']
        if name in known_seeds:
            continue
        row = by_name.get(name)
        if row is None:
            session.add(Food(seed_name=name, **item))
            added += 1
        elif (row.seed_name is None and row.nutrition_source == item['nutrition_source']
              and row.portion_desc == item['portion_desc']):
            # Adopt legacy seeds once. Subsequent starts respect Admin changes.
            row.seed_name = name
            row.is_meal = item.get('is_meal', True)
            if 'fdc_id=' in row.nutrition_source or 'mắm tôm/xì dầu' in name:
                row.preference_tags = item['preference_tags']
            if not row.image_url:
                row.image_url = item['image_url']
        known_seeds.add(name)
    return added


def seed_foods(csv_path: Path = DEFAULT_CSV_PATH) -> int:
    with SessionLocal.begin() as session:
        added = sync_foods(session, csv_path)
    print(f'Added {added} foods from {csv_path.name} and meal portions.')
    return added


if __name__ == '__main__':
    seed_foods()
