import React from 'react';
import { Check, Dumbbell, Moon, Utensils } from 'lucide-react';
import { formatDate } from '../dateUtils';

export function completionMessage(result, label) {
  if (result.already_completed) return 'Already recorded.';
  if (!result.day_advanced) return label + ' recorded.';
  const count = result.current_streak;
  return 'Day complete! Streak · ' + count + (count === 1 ? ' day' : ' days') +
    '. Your next demo day has started · ' + formatDate(result.as_of) + '.';
}

export default function RoutineStatus({ state, week = false }) {
  if (!state) return null;
  const rest = state.day_type === 'rest';
  const WorkoutIcon = rest ? Moon : state.workout_completed ? Check : Dumbbell;
  const MealIcon = state.meals_completed === 3 ? Check : Utensils;
  const offset = (state.routine_day - 1) % 7;
  return (
    <div className="routine" aria-label="Daily goals">
      <div className="routine-line">
        <strong>Demo day {state.routine_day} · {formatDate(state.as_of)}</strong>
        <span><WorkoutIcon size={16} />{rest ? 'Rest day' : state.workout_completed ? 'Workout done' : '1 workout left'}</span>
        <span><MealIcon size={16} />{state.meals_completed} / 3 meals</span>
      </div>
      {week && <div className="routine-week" aria-label="Training and rest schedule">
        {Array.from({ length: 7 }, (_, i) => {
          const number = state.routine_day - offset + i;
          const train = number % 2 === 1;
          return <div key={number} aria-current={i === offset ? 'date' : undefined}>
            <small>Day {number}</small>
            {train ? <Dumbbell size={16} /> : <Moon size={16} />}
            {train ? 'Train' : 'Rest'}
          </div>;
        })}
      </div>}
      <small>{rest ? 'Complete all three meals' : 'Complete one workout and all three meals'} to earn a streak day and start the next demo day automatically.</small>
    </div>
  );
}
