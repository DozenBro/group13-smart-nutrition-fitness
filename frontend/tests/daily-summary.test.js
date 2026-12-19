import assert from 'node:assert/strict';
import test from 'node:test';
import { formatDate, kcal, vietnamDay } from '../src/dateUtils.js';
import { todaysMeals } from '../src/today.js';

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

test('regeneration keeps logged portions and excludes uncompleted and older items', async () => {
  const active = plan(4, today, true, 610.5);
  const history = [
    active, plan(3, today, false, 700, false), plan(2, today, false, 420.75),
    plan(1, yesterday, false, 620),
  ];
  const summary = await todaysMeals(async () => history);
  assert.equal(summary.plan, active);
  assert.equal(summary.logged, 1031.25);
});

test('same-day entries across the page boundary are included exactly once', async () => {
  const cursors = [];
  const page = Array.from({ length: 10 }, (_, i) => plan(12 - i, today, i === 0, 10));
  const { logged } = await todaysMeals(async before => {
    cursors.push(before);
    return before ? [plan(2, today, false, 120), plan(1, yesterday, false, 90)] : page;
  });
  assert.deepEqual(cursors, [undefined, 3]);
  assert.equal(logged, 220);
});

test('a failed second page cannot silently undercount the day', async () => {
  const page = Array.from({ length: 10 }, (_, i) => plan(11 - i, today, i === 0, 50));
  await assert.rejects(todaysMeals(async before => {
    if (before) throw new Error('offline');
    return page;
  }), /offline/);
});

test('Vietnam day boundary, date-only labels and display rounding', () => {
  assert.equal(vietnamDay(new Date('2026-12-18T16:59:59Z')), yesterday);
  assert.equal(vietnamDay(new Date('2026-12-18T17:00:00Z')), today);
  assert.equal(formatDate(today), '19/12/2026');
  assert.equal(kcal(2594.5), '2,595');
});
