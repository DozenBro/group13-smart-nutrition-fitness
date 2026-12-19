from datetime import date
from typing import Annotated

from fastapi import Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import MealLog, MealPlan, MealPlanItem, WorkoutLog
from .workout import activity_today


def get_today() -> date:
    return activity_today()


Today = Annotated[date, Depends(get_today)]


def user_active_dates(session: Session, user_id: int) -> list[date]:
    workouts = select(WorkoutLog.activity_date).where(WorkoutLog.user_id == user_id)
    meals = (select(MealLog.activity_date).join(MealPlanItem).join(MealPlan)
             .where(MealPlan.user_id == user_id))
    return list(session.scalars(workouts.union(meals)))
