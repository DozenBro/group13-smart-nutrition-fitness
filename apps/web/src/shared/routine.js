// The backend marks only the active plan for the account's current demo day.
// Replaced plans remain readable but must not inflate the active counter.
export async function todaysMeals(readHistory) {
  const plan = (await readHistory()).find(row => row.can_complete) ?? null;
  const logged = plan?.items.reduce((sum, item) => sum + (item.completed ? item.calories : 0), 0) ?? 0;
  return { plan, logged };
}

export function canReplace(plan) {
  const count = plan.items.filter(item => item.completed).length;
  return count === 0 || count === plan.items.length;
}

export function canTrain(state) {
  return state?.day_type === 'training' && !state.workout_completed;
}

// A different tab can advance the account while this view is in the background.
// Keep an explicit filter during the same day, including a review of a past session.
export function selectWorkoutSession(sessions, selected, dayChanged) {
  if (selected === 'all') return 'all';
  if (!dayChanged && sessions.some(session => session.id === selected)) return selected;
  return sessions.find(session => !session.completed)?.id ?? 'all';
}
