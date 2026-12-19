from datetime import date
from decimal import Decimal
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from .activity import Today, user_active_dates
from .dependencies import CurrentUserDependency, SessionDependency
from .foods import MAX_VND
from .health_api import EstimateOutput, get_estimate
from .meals import RULE, SLOTS, TOLERANCE, select_meals
from .models import Food, MealLog, MealPlan, MealPlanItem, User
from .workout import calculate_streak

router = APIRouter(prefix='/api', tags=['meals'])


class PlanInput(BaseModel):
    model_config = ConfigDict(extra='forbid')
    budget_vnd: int = Field(gt=0, le=MAX_VND, strict=True)
    preference: Literal['none', 'vegetarian'] = 'none'


class ItemOutput(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    food_id: int
    slot: str
    food_name: str
    quantity: int
    portion_desc: str
    calories: float
    price_vnd: int
    protein_g: float
    carbs_g: float
    fat_g: float
    nutrition_source: str
    price_source: str
    image_url: str | None
    completed: bool = False


class PlanOutput(BaseModel):
    status: Literal['matched'] = 'matched'
    id: int
    service_date: date
    target_kcal: float
    budget_vnd: int
    preference: str
    tolerance_pct: int
    rule_version: str
    total_kcal: float
    total_price_vnd: int
    items: list[ItemOutput]
    can_complete: bool


class NoMatch(BaseModel):
    status: Literal['no_match'] = 'no_match'
    detail: str


class MealCompletion(BaseModel):
    item_id: int
    activity_date: date
    already_completed: bool
    current_streak: int


def plan_query(user_id):
    return (select(MealPlan).where(MealPlan.user_id == user_id)
            .options(selectinload(MealPlan.items).selectinload(MealPlanItem.log))
            .order_by(MealPlan.id.desc()))


def current_id(session, owner, today):
    return session.scalar(select(MealPlan.id).where(
        MealPlan.user_id == owner, MealPlan.service_date == today
    ).order_by(MealPlan.id.desc()).limit(1))


def output(plan: MealPlan, latest: int | None):
    items = []
    for row in plan.items:
        item = ItemOutput.model_validate(row)
        item.completed = row.log is not None
        items.append(item)
    return PlanOutput(
        id=plan.id, service_date=plan.service_date, target_kcal=plan.target_kcal,
        budget_vnd=plan.budget_vnd, preference=plan.preference, tolerance_pct=plan.tolerance_pct,
        rule_version=plan.rule_version, can_complete=plan.id == latest, items=items,
        total_kcal=sum(row.calories for row in plan.items),
        total_price_vnd=sum(row.price_vnd for row in plan.items),
    )


@router.post('/meal-plans', status_code=201, response_model=PlanOutput, responses={200: {'model': NoMatch}})
def generate(data: PlanInput, user: CurrentUserDependency, session: SessionDependency, today: Today,
             estimate: Annotated[EstimateOutput, Depends(get_estimate)]):
    if estimate.measurement_id is None:
        raise HTTPException(422, 'Save a measurement on Dashboard & history first.')
    if estimate.tdee_missing_fields:
        missing = ', '.join(field.replace('_', ' ') for field in estimate.tdee_missing_fields)
        raise HTTPException(422, f'Complete your health profile first. Missing {missing}.')
    if estimate.tdee is None:
        raise HTTPException(422, 'Check your latest measurement and profile to get an energy estimate.')

    target = Decimal(str(estimate.tdee))
    foods = session.scalars(select(Food).where(Food.is_active, Food.is_meal))
    chosen = select_meals(foods, target, data.budget_vnd, data.preference)
    if chosen is None:
        result = NoMatch(detail='No match for this target and budget. Try a higher budget or check the available meals.')
        return JSONResponse(status_code=200, content=result.model_dump())

    # Serialize plan replacement and completion for this account.
    session.get(User, user.id, with_for_update=True)
    plan = MealPlan(user_id=user.id, service_date=today, target_kcal=target, budget_vnd=data.budget_vnd,
                    preference=data.preference, tolerance_pct=TOLERANCE, rule_version=RULE)
    for slot, food in zip(SLOTS, chosen):
        plan.items.append(MealPlanItem(
            food_id=food.id, slot=slot, food_name=food.name, portion_desc=food.portion_desc, quantity=1,
            calories=food.calories, price_vnd=food.price_vnd, protein_g=food.protein_g,
            carbs_g=food.carbs_g, fat_g=food.fat_g, nutrition_source=food.nutrition_source,
            price_source=food.price_source, image_url=food.image_url,
        ))
    session.add(plan)
    session.flush()
    result = output(plan, plan.id)
    session.commit()
    return result


@router.get('/meal-plans', response_model=list[PlanOutput])
def history(user: CurrentUserDependency, session: SessionDependency, today: Today,
            before_id: Annotated[int | None, Query(gt=0)] = None):
    query = plan_query(user.id)
    if before_id is not None:
        query = query.where(MealPlan.id < before_id)
    latest = current_id(session, user.id, today)
    return [output(plan, latest) for plan in session.scalars(query.limit(10))]


@router.get('/meal-plans/{plan_id}', response_model=PlanOutput)
def read_plan(plan_id: int, user: CurrentUserDependency, session: SessionDependency, today: Today):
    plan = session.scalar(plan_query(user.id).where(MealPlan.id == plan_id))
    if not plan:
        raise HTTPException(404, 'Meal plan not found.')
    return output(plan, current_id(session, user.id, today))


@router.post('/meal-plan-items/{item_id}/complete', status_code=201, response_model=MealCompletion,
             responses={200: {'model': MealCompletion}})
def complete(item_id: int, response: Response, user: CurrentUserDependency,
             session: SessionDependency, today: Today):
    session.get(User, user.id, with_for_update=True)
    item = session.scalar(select(MealPlanItem).join(MealPlan).where(
        MealPlanItem.id == item_id, MealPlan.user_id == user.id))
    if item is None:
        raise HTTPException(404, 'Meal not found.')
    logged = session.get(MealLog, item_id)
    if logged is None and item.plan_id != current_id(session, user.id, today):
        raise HTTPException(409, "Only today's latest plan can be completed. Reload your meals.")
    if logged is None:
        session.add(MealLog(item_id=item_id, activity_date=today))
        session.flush()
    else:
        response.status_code = 200
    result = MealCompletion(item_id=item_id, already_completed=logged is not None,
                            activity_date=logged.activity_date if logged else today,
                            current_streak=calculate_streak(user_active_dates(session, user.id), today))
    session.commit()
    return result
