"""One training/rest calendar per account. Only demo activity uses this clock."""
from datetime import date, datetime, timedelta, timezone
from typing import Annotated, Literal

from fastapi import Depends
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .core.models import MealLog, MealPlan, MealPlanItem, User, WorkoutLog

ACTIVITY_TZ = timezone(timedelta(hours=7))


def activity_today(now: datetime | None = None) -> date:
    now = now or datetime.now(timezone.utc)
    if now.tzinfo is None:
        raise ValueError('now must be timezone-aware.')
    return now.astimezone(ACTIVITY_TZ).date()


def routine_date(last: date | None, today: date) -> date:
    return max(today, last + timedelta(days=1)) if last else today


def effective_streak(last: date | None, stored: int, day: date) -> int:
    """Keep the previous full day until the current demo day ends."""
    return stored if last == day - timedelta(days=1) else 0


class StreakOutput(BaseModel):
    real_date: date
    routine_day: int
    day_type: Literal['training', 'rest']
    meals_completed: int
    workout_completed: bool
    current_streak: int
    active_today: bool
    last_active_date: date | None
    as_of: date


def get_today() -> date:
    return activity_today()


Today = Annotated[date, Depends(get_today)]
ONE_DAY = timedelta(days=1)


def lock_account(session: Session, owner: int) -> User:
    # Authentication has already loaded this row. Re-read it after the lock
    # so simultaneous requests see the progress committed by the first tab.
    return session.get(User, owner, with_for_update=True, populate_existing=True)


def account_day(user: User, today: date) -> date:
    return routine_date(user.routine_completed_on, today)


def current_id(session: Session, owner: int, day: date) -> int | None:
    return session.scalar(select(func.max(MealPlan.id)).where(
        MealPlan.user_id == owner, MealPlan.service_date == day))


def meal_count(session: Session, plan_id: int | None) -> int:
    if plan_id is None:
        return 0
    return session.scalar(select(func.count()).select_from(MealLog)
                          .join(MealPlanItem, MealLog.item_id == MealPlanItem.id)
                          .where(MealPlanItem.plan_id == plan_id))


def progress(session: Session, user: User, today: date) -> StreakOutput:
    day = account_day(user, today)
    number = (day - (user.routine_started_on or day)).days + 1
    trained = session.scalar(select(WorkoutLog.id).where(
        WorkoutLog.user_id == user.id, WorkoutLog.activity_date == day).limit(1)) is not None
    meals = meal_count(session, current_id(session, user.id, day))
    return StreakOutput(
        current_streak=effective_streak(user.routine_completed_on, user.routine_streak, day),
        active_today=bool(trained or meals),
        last_active_date=day if trained or meals else user.routine_completed_on,
        as_of=day, real_date=today, routine_day=number,
        day_type='training' if number % 2 else 'rest',
        meals_completed=meals, workout_completed=trained,
    )


def finish_if_ready(session: Session, user: User, today: date) -> tuple[StreakOutput, bool]:
    """Call inside the same locked transaction as a newly inserted completion."""
    session.flush()
    state = progress(session, user, today)
    if state.meals_completed < 3 or (state.day_type == 'training' and not state.workout_completed):
        return state, False
    user.routine_completed_on = state.as_of
    user.routine_streak = state.current_streak + 1
    return progress(session, user, today), True
