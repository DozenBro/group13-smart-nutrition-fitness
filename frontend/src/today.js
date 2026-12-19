// History is newest first, in pages of 10. A replacement makes the old plan
// read-only, but its completed portions still count toward the day's intake.
export async function todaysMeals(readHistory) {
  let page = await readHistory();
  const plan = page.find(row => row.can_complete);
  if (!plan) return { plan: null, logged: 0 };
  let logged = 0;
  for (;;) {
    for (const row of page) {
      if (row.service_date !== plan.service_date) continue;
      for (const item of row.items) {
        if (item.completed) logged += item.calories;
      }
    }
    if (page.length < 10 || page.at(-1).service_date !== plan.service_date) break;
    page = await readHistory(page.at(-1).id);
  }
  return { plan, logged };
}
