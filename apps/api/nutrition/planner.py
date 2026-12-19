from decimal import Decimal
from itertools import product

SLOTS = ('breakfast', 'lunch', 'dinner')
TOLERANCE = 10
RULE = 'rotate-kcal-price-id-v2'


def select_meals(foods, target: Decimal, budget: int, preference: str, *,
                 yesterday=frozenset(), replacing=frozenset()):
    """Exclude yesterday. Prefer more dish changes when replacing today's menu."""
    pools = {slot: [] for slot in SLOTS}
    for food in foods:
        if food.id in yesterday:
            continue
        if not food.is_active or not food.is_meal or food.calories <= 0 or food.price_vnd > budget:
            continue
        tags = {t.strip().lower() for t in (food.preference_tags or '').split(',')}
        if preference == 'vegetarian' and ('vegetarian' not in tags or tags & {'seafood', 'non-vegetarian'}):
            continue
        for slot in set(food.meal_slot.lower().replace(' ', '').split(',')) & pools.keys():
            pools[slot].append(food)

    best = best_key = None
    allowed = target * TOLERANCE / 100
    for breakfast, lunch, dinner in product(*(pools[slot] for slot in SLOTS)):
        ids = (breakfast.id, lunch.id, dinner.id)
        if len(set(ids)) != 3:
            continue
        price = breakfast.price_vnd + lunch.price_vnd + dinner.price_vnd
        if price > budget:
            continue
        distance = abs(breakfast.calories + lunch.calories + dinner.calories - target)
        repeated = len(replacing.intersection(ids))
        if repeated == len(SLOTS):
            continue
        key = (repeated, distance, price, ids)
        if distance <= allowed and (best_key is None or key < best_key):
            best_key = key
            best = (breakfast, lunch, dinner)
    return best
