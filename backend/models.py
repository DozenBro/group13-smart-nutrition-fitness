from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean, CheckConstraint, Date, DateTime, ForeignKey, Index, Integer,
    Numeric, String, Text, UniqueConstraint, func, text, true,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Measurement(Base):
    __tablename__ = 'measurements'
    __table_args__ = (
        CheckConstraint('weight_kg > 0 AND weight_kg <= 500', name='weight_range'),
        CheckConstraint('height_cm >= 50 AND height_cm <= 250', name='height_range'),
        Index('ix_measurements_user_created', 'user_id', text('created_at DESC'), text('id DESC')),
    )

    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    user: Mapped["User"] = relationship(back_populates="measurements")
    id: Mapped[int] = mapped_column(primary_key=True)
    weight_kg: Mapped[Decimal] = mapped_column(Numeric(5, 2))
    height_cm: Mapped[Decimal] = mapped_column(Numeric(5, 2))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Food(Base):
    __tablename__ = 'foods'
    __table_args__ = (
        UniqueConstraint('seed_name', name='uq_food_seed_name'),
        CheckConstraint('calories >= 0', name='food_calories_non_negative'),
        CheckConstraint('protein_g >= 0', name='food_protein_non_negative'),
        CheckConstraint('carbs_g >= 0', name='food_carbs_non_negative'),
        CheckConstraint('fat_g >= 0', name='food_fat_non_negative'),
        CheckConstraint('price_vnd >= 0', name='food_price_non_negative'),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(150), unique=True, index=True)
    seed_name: Mapped[str | None] = mapped_column(String(150))
    is_meal: Mapped[bool] = mapped_column(Boolean, default=True, server_default=true())
    portion_desc: Mapped[str] = mapped_column(String(100))  # Eg: "one medium bowl (~350g)"
    calories: Mapped[Decimal] = mapped_column(Numeric(7, 2))
    protein_g: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    carbs_g: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    fat_g: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    price_vnd: Mapped[int] = mapped_column(Integer)
    meal_slot: Mapped[str] = mapped_column(String(50), index=True)  # Eg: "breakfast,lunch,dinner"
    preference_tags: Mapped[str | None] = mapped_column(Text, nullable=True)  # Eg: "high-protein,no-pork"
    nutrition_source: Mapped[str] = mapped_column(String(255))
    price_source: Mapped[str] = mapped_column(String(255))
    image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default='true')
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ExerciseCategory(Base):
    __tablename__ = 'exercise_categories'

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default=true())
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Exercise(Base):
    __tablename__ = 'exercises'
    __table_args__ = (
        CheckConstraint("difficulty IN ('beginner', 'intermediate', 'advanced')", name='exercise_difficulty_valid'),
        CheckConstraint("activity_unit IN ('reps', 'seconds')", name='exercise_unit_valid'),
        CheckConstraint("review_status IN ('pending', 'approved')", name='exercise_review_status_valid'),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(150), unique=True, index=True)
    category_id: Mapped[int] = mapped_column(ForeignKey('exercise_categories.id'), index=True)
    equipment: Mapped[str] = mapped_column(String(100))
    difficulty: Mapped[str] = mapped_column(String(20))
    instructions: Mapped[str] = mapped_column(Text)
    activity_unit: Mapped[str] = mapped_column(String(20))
    goal_tags: Mapped[str] = mapped_column(Text)
    source: Mapped[str] = mapped_column(String(255))
    image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    video_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    review_status: Mapped[str] = mapped_column(String(20), default='pending', server_default='pending')
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default=true())
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    category: Mapped[ExerciseCategory] = relationship()


class WorkoutPlan(Base):
    __tablename__ = 'workout_plans'
    __table_args__ = (
        CheckConstraint("goal IN ('weight_loss', 'muscle_gain', 'maintenance')", name='plan_goal_valid'),
        CheckConstraint("status IN ('active', 'archived')", name='plan_status_valid'),
        Index('uq_workout_plans_one_active', 'user_id', unique=True,
              postgresql_where=text("status = 'active'"),
              sqlite_where=text("status = 'active'")),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), index=True)
    goal: Mapped[str] = mapped_column(String(20))
    template_description: Mapped[str | None] = mapped_column(Text)
    selection_rule: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default='active', server_default='active')
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    sessions: Mapped[list['WorkoutSession']] = relationship(
        back_populates='plan', cascade='all, delete-orphan',
        order_by='WorkoutSession.day_number, WorkoutSession.id',
    )


class WorkoutSession(Base):
    __tablename__ = 'workout_sessions'
    __table_args__ = (
        CheckConstraint('day_number >= 1 AND day_number <= 7', name='session_day_range'),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    plan_id: Mapped[int] = mapped_column(ForeignKey('workout_plans.id'), index=True)
    day_number: Mapped[int] = mapped_column(Integer)
    title: Mapped[str] = mapped_column(String(100))

    plan: Mapped[WorkoutPlan] = relationship(back_populates='sessions')
    items: Mapped[list['PlanItem']] = relationship(
        back_populates='session', cascade='all, delete-orphan',
        order_by='PlanItem.position',
    )


class PlanItem(Base):
    __tablename__ = 'plan_items'
    __table_args__ = (
        CheckConstraint('sets > 0', name='item_sets_positive'),
        CheckConstraint('rest_seconds >= 0', name='item_rest_non_negative'),
        CheckConstraint('reps IS NULL OR reps > 0', name='item_reps_positive'),
        CheckConstraint('duration_seconds IS NULL OR duration_seconds > 0', name='item_duration_positive'),
        CheckConstraint(
            '(reps IS NOT NULL AND duration_seconds IS NULL) OR (reps IS NULL AND duration_seconds IS NOT NULL)',
            name='item_reps_xor_duration',
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[int] = mapped_column(ForeignKey('workout_sessions.id'), index=True)
    exercise_id: Mapped[int] = mapped_column(ForeignKey('exercises.id'))
    position: Mapped[int] = mapped_column(Integer)
    exercise_name: Mapped[str] = mapped_column(String(150))
    instructions: Mapped[str] = mapped_column(Text)
    image_url: Mapped[str | None] = mapped_column(Text)
    video_url: Mapped[str | None] = mapped_column(Text)
    sets: Mapped[int] = mapped_column(Integer)
    reps: Mapped[int | None] = mapped_column(Integer, nullable=True)
    duration_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    rest_seconds: Mapped[int] = mapped_column(Integer)

    session: Mapped[WorkoutSession] = relationship(back_populates='items')
    exercise: Mapped[Exercise] = relationship()


class WorkoutLog(Base):
    __tablename__ = 'workout_logs'
    __table_args__ = (
        UniqueConstraint('user_id', 'session_id', name='uq_workout_logs_user_session'),
        Index('ix_workout_logs_user_date', 'user_id', 'activity_date'),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    session_id: Mapped[int] = mapped_column(ForeignKey('workout_sessions.id'))
    activity_date: Mapped[date] = mapped_column(Date)
    completed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

class User(Base):
    __tablename__ = 'users'
    routine_started_on: Mapped[date | None] = mapped_column(Date)
    routine_completed_on: Mapped[date | None] = mapped_column(Date)
    routine_streak: Mapped[int] = mapped_column(Integer, default=0, server_default='0')
    __table_args__ = (
        CheckConstraint("role IN ('member','admin')", name='users_role_valid'),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(20), default='member', nullable=False)
    is_locked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Relationships
    profile: Mapped["Profile"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")
    sessions: Mapped[list["Session"]] = relationship(back_populates="user", cascade="all, delete-orphan")
    measurements: Mapped[list["Measurement"]] = relationship(back_populates="user")

class Profile(Base):
    __tablename__ = 'profiles'
    __table_args__ = (
        CheckConstraint(
            'age_years IS NULL OR (age_years >= 19 AND age_years <= 78)',
            name='profiles_age_range',
        ),
        CheckConstraint(
            "sex_for_equation IS NULL OR sex_for_equation IN ('male','female')",
            name='profiles_sex_valid',
        ),
        CheckConstraint(
            "activity_level IS NULL OR activity_level IN "
            "('sedentary','lightly_active','moderately_active','active','very_active')",
            name='profiles_activity_valid',
        ),
    )

    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), primary_key=True)
    age_years: Mapped[int | None] = mapped_column(nullable=True)
    sex_for_equation: Mapped[str | None] = mapped_column(String(10), nullable=True) # 'male' or 'female'
    activity_level: Mapped[str | None] = mapped_column(String(30), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    user: Mapped["User"] = relationship(back_populates="profile")

class Session(Base):
    __tablename__ = 'sessions'
    __table_args__ = (
        CheckConstraint('expires_at > created_at', name='sessions_expiry_after_created'),
        CheckConstraint(
            'revoked_at IS NULL OR revoked_at >= created_at',
            name='sessions_revoked_after_created',
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), nullable=False, index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    user: Mapped["User"] = relationship(back_populates="sessions")


class MealPlan(Base):
    __tablename__ = 'meal_plans'
    __table_args__ = (
        CheckConstraint('target_kcal > 0 AND budget_vnd > 0', name='meal_target_valid'),
        Index('ix_meal_owner_date', 'user_id', 'service_date', 'id'),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    service_date: Mapped[date] = mapped_column(Date)
    target_kcal: Mapped[Decimal] = mapped_column(Numeric(9, 2))
    budget_vnd: Mapped[int] = mapped_column(Integer)
    preference: Mapped[str] = mapped_column(String(20))
    tolerance_pct: Mapped[int] = mapped_column(Integer)
    rule_version: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    items: Mapped[list['MealPlanItem']] = relationship(order_by='MealPlanItem.id')


class MealPlanItem(Base):
    __tablename__ = 'meal_plan_items'
    __table_args__ = (
        UniqueConstraint('plan_id', 'slot', name='uq_meal_plan_slot'),
        UniqueConstraint('plan_id', 'food_id', name='uq_meal_plan_food'),
        CheckConstraint("slot IN ('breakfast','lunch','dinner')", name='meal_slot_valid'),
        CheckConstraint('quantity = 1 AND price_vnd >= 0 AND calories > 0', name='meal_portion_valid'),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    plan_id: Mapped[int] = mapped_column(ForeignKey('meal_plans.id'))
    food_id: Mapped[int] = mapped_column(ForeignKey('foods.id'))
    slot: Mapped[str] = mapped_column(String(12))
    food_name: Mapped[str] = mapped_column(String(150))
    quantity: Mapped[int] = mapped_column(Integer)
    portion_desc: Mapped[str] = mapped_column(String(100))
    price_vnd: Mapped[int] = mapped_column(Integer)
    calories: Mapped[Decimal] = mapped_column(Numeric(7, 2))
    protein_g: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    carbs_g: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    fat_g: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    nutrition_source: Mapped[str] = mapped_column(String(255))
    price_source: Mapped[str] = mapped_column(String(255))
    image_url: Mapped[str | None] = mapped_column(Text)
    log: Mapped['MealLog | None'] = relationship()


class MealLog(Base):
    __tablename__ = 'meal_logs'
    item_id: Mapped[int] = mapped_column(ForeignKey('meal_plan_items.id'), primary_key=True)
    activity_date: Mapped[date] = mapped_column(Date)
    completed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
