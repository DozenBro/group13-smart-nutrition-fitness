from datetime import datetime
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from apps.api.core.dependencies import AdminDependency, SessionDependency
from apps.api.core.models import Food

router = APIRouter(prefix='/api/foods', tags=['foods'])
MAX_VND = 2_147_483_647


class FoodInput(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True, str_min_length=1)
    name: str = Field(max_length=150)
    portion_desc: str = Field(max_length=100)
    calories: Decimal = Field(gt=0, max_digits=7, decimal_places=2)
    protein_g: Decimal = Field(ge=0, max_digits=6, decimal_places=2)
    carbs_g: Decimal = Field(ge=0, max_digits=6, decimal_places=2)
    fat_g: Decimal = Field(ge=0, max_digits=6, decimal_places=2)
    price_vnd: int = Field(ge=0, le=MAX_VND, strict=True)
    meal_slot: str = Field(max_length=50)
    preference_tags: str | None = Field(default=None, max_length=500)
    nutrition_source: str = Field(max_length=255)
    price_source: str = Field(max_length=255)
    image_url: str | None = Field(default=None, max_length=2000, pattern=r'^https?://[^\s]+$')
    is_meal: bool = True

    @field_validator('meal_slot', 'preference_tags')
    @classmethod
    def normalize_tokens(cls, value, info):
        if value is None:
            return None
        tokens = list(dict.fromkeys(t.strip().lower() for t in value.split(',')))
        if '' in tokens:
            raise ValueError('Use comma-separated values without empty entries.')
        if info.field_name == 'meal_slot' and set(tokens) - {'breakfast', 'lunch', 'dinner', 'snack'}:
            raise ValueError('Use breakfast, lunch, dinner or snack.')
        if {'vegetarian', 'vegan'} & set(tokens) and {'non-vegetarian', 'seafood'} & set(tokens):
            raise ValueError('Check the conflicting dietary tags.')
        return ','.join(tokens)


class FoodOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    portion_desc: str
    calories: float
    protein_g: float
    carbs_g: float
    fat_g: float
    price_vnd: int
    meal_slot: str
    preference_tags: str | None
    nutrition_source: str
    price_source: str
    image_url: str | None
    is_active: bool
    is_meal: bool
    created_at: datetime


@router.get('', response_model=list[FoodOutput])
def list_foods(
    session: SessionDependency,
    meal_slot: Annotated[str | None, Query(max_length=50)] = None,
    max_price_vnd: Annotated[int | None, Query(ge=0, le=MAX_VND)] = None,
    tag: Annotated[str | None, Query(max_length=50)] = None,
    search: Annotated[str | None, Query(max_length=150)] = None,
    is_meal: bool | None = None,
    offset: Annotated[int, Query(ge=0, le=MAX_VND)] = 0,
    limit: Annotated[int, Query(ge=1, le=200)] = 100,
):
    query = select(Food).where(Food.is_active.is_(True))
    if search and search.strip():
        query = query.where(Food.name.icontains(search.strip(), autoescape=True))
    if is_meal is not None:
        query = query.where(Food.is_meal == is_meal)
    if max_price_vnd is not None:
        query = query.where(Food.price_vnd <= max_price_vnd)
    for field, value in [(Food.meal_slot, meal_slot), (Food.preference_tags, tag)]:
        if value and value.strip():
            tokens = func.string_to_array(func.lower(func.replace(field, ', ', ',')), ',')
            query = query.where(func.array_position(tokens, value.strip().lower()).is_not(None))
    return session.scalars(query.order_by(Food.name, Food.id).offset(offset).limit(limit)).all()


def save_food(session: Session, row: Food):
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(409, 'A food item with this name already exists.')
    session.refresh(row)
    return row


def active_food(session: Session, food_id: int):
    row = session.get(Food, food_id, with_for_update=True)
    if not row or not row.is_active:
        raise HTTPException(404, 'Food item not found.')
    return row


@router.post('', response_model=FoodOutput, status_code=201)
def create_food(data: FoodInput, session: SessionDependency, admin: AdminDependency):
    row = Food(**data.model_dump())
    session.add(row)
    return save_food(session, row)


@router.put('/{food_id}', response_model=FoodOutput)
def update_food(food_id: int, data: FoodInput, session: SessionDependency, admin: AdminDependency):
    row = active_food(session, food_id)
    for field, value in data.model_dump().items():
        setattr(row, field, value)
    return save_food(session, row)


@router.delete('/{food_id}', status_code=204)
def deactivate_food(food_id: int, session: SessionDependency, admin: AdminDependency):
    active_food(session, food_id).is_active = False
    session.commit()
