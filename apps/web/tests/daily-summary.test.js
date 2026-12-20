import assert from 'node:assert/strict';
import test from 'node:test';
import { formatDate, kcal, vietnamDay } from '../src/shared/dateUtils.js';
import { canReplace, canTrain, selectWorkoutSession, todaysMeals } from '../src/shared/routine.js';

const today = '2026-12-19';
const yesterday = '2026-12-18';

function plan(id, date, active, amount, completed = true) {
  return {
    id, service_date: date, can_complete: active,
    items: [{ calories: amount, completed }],
  };
}

test('an empty or historical list does not count as today’s plan', async () => {
  for (const history of [[], [plan(1, yesterday, false, 500)]]) {
    assert.deepEqual(await todaysMeals(async () => history), { plan: null, logged: 0 });
  }
});

test('only completed items in the current plan contribute calories', async () => {
  const active = plan(4, today, true, 610.5);
  active.items.push({ calories: 712, completed: false });
  const history = [active, plan(2, today, false, 420.75), plan(1, yesterday, false, 620)];
  const summary = await todaysMeals(async () => history);
  assert.equal(summary.plan, active);
  assert.equal(summary.logged, 610.5);
  const next = await todaysMeals(async () => [plan(5, today, true, 610.5, false), ...history]);
  assert.equal(next.logged, 0);
});

test('meal replacement is available only before starting or after finishing', () => {
  for (const count of [0, 1, 2, 3]) {
    const items = [0, 1, 2].map(i => ({ completed: i < count }));
    assert.equal(canReplace({ items }), count === 0 || count === 3);
  }
});

test('only an unfinished training day allows recording a workout', () => {
  assert.equal(canTrain(null), false);
  assert.equal(canTrain({ day_type: 'rest', workout_completed: false }), false);
  assert.equal(canTrain({ day_type: 'training', workout_completed: true }), false);
  assert.equal(canTrain({ day_type: 'training', workout_completed: false }), true);
});

test('Vietnam day boundary, date-only labels and display rounding', () => {
  assert.equal(vietnamDay(new Date('2026-12-18T16:59:59Z')), yesterday);
  assert.equal(vietnamDay(new Date('2026-12-18T17:00:00Z')), today);
  assert.equal(formatDate(today), '19/12/2026');
  assert.equal(kcal(2594.5), '2,595');
});

test('returning after another tab advances the day selects the next workout', () => {
  const sessions = [{ id: 1, completed: true }, { id: 2, completed: false }];
  assert.equal(selectWorkoutSession(sessions, 1, true), 2);
  assert.equal(selectWorkoutSession(sessions, 1, false), 1);
  assert.equal(selectWorkoutSession(sessions, 'all', true), 'all');
  assert.equal(selectWorkoutSession(sessions, 99, false), 2);
  assert.equal(selectWorkoutSession([sessions[0]], 1, true), 'all');
});
