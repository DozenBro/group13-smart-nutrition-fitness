# 003 · Meals and daily goals

Reconstructed from `0aaab92` · [BR-003](../business-requirements/README.md#br-003) · [BR-004](../business-requirements/README.md#br-004) · [Plan](plan.md) · [Tasks](tasks.md)

Members need an affordable menu and one reliable measure of daily progress. US-S01 originated in Sprint 2. Its final rules span both planners and live here.

## Functional requirements

- **FR-301 · S3-D03** — Allow public food lookup and Admin maintenance of priced, sourced portions. Preserve saved menu values.
- **FR-302 · S3-D01/02** — Select three distinct active whole meals with positive calories, one per matching slot. Compare decimal totals before display rounding. Stay within budget and 90–110% of current TDEE inclusive. With no preference, accept any eligible dish. Vegetarian requires the exact `vegetarian` tag and excludes `seafood` and `non-vegetarian`.
- **FR-303** — Only the owner may log the latest menu for the demo day. Count only its logged portions. Allow replacement only before the first meal log. After that, return 409 until the account day changes. If the workout is still due, keep all three meals and their calories visible.
- **FR-304 · D-05** — Each account has its own calendar. The first saved menu or workout plan starts day 1. Odd days are training days and even days are rest days, including across weeks. Use the later of today's Vietnam date and the day after the last complete day.

## User scenarios

### US-M01

**P1 · FR-302** — As a Member I need a menu that fits my target and budget before I can record meals.

- **AC1** — Given a qualifying combination, when generating a menu, then breakfast, lunch and dinner meet FR-302. Show servings, target, calories and cost.
- **AC2** — Explain missing measurements, profile or unavailable TDEE. Reject invalid preferences and budgets outside 1–2,147,483,647 whole VND.
- **AC3** — A valid search without a solution returns `no_match`, explains the constraint and preserves any existing plan.
- **AC4** — Exclude every food from the previous demo date’s latest menu. A same-day replacement must change at least one dish. Prefer more changes, then smaller calorie error, lower price and finally lower IDs in slot order.
- **AC5** — The owner can reopen saved menus after refresh. Even an Admin cannot read another account’s plan.

### US-M02

**P1 · FR-303** — As a Member I need an accurate daily calorie count so a replaced menu cannot inflate my intake.

- **AC1** — Given another account’s item or an unlogged item on an obsolete menu, when I submit it, then no log is created.
- **AC2** — A retry, even from another tab, leaves one log. Failed writes leave progress unchanged.
- **AC3** — Apply US-S01 after each completion, regardless of which activity comes last.
- **AC4** — If the final meal completes the day, verify [US-S01 AC3](#us-s01) even when two tabs submit it. If training is pending, keep 3/3 meals logged after reload, block a new menu and offer a link to Workouts.
- **AC5 · Excluded** — No undo or backdating in this release.

### US-S01

**P1 · FR-304** — As a Member I need a streak that rewards complete days across both planners.

- **AC1** — Given a training day, when all three meals and one session are complete, then award one day. A partial day earns nothing.
- **AC2** — A rest day requires just the three meals. Apply [FR-203](../002-workout/spec.md#functional-requirements) to additional workout attempts.
- **AC3** — Advance immediately and once. Show the earned streak, zero logged calories and no current menu.
- **AC4** — Refresh, login, a repeated submission or a goal change cannot grant another day or erase earned credit.
- **AC5** — If the real Vietnam date passes an unfinished demo day, the streak drops to zero. Other accounts are unaffected.

### US-AD03

**P2 · FR-301** — As an Admin I need to maintain portions when prices or ingredients change. The seed supports initial use.

- **AC1** — Given a Member or signed-out caller, when they attempt a catalog write, then deny it. Admins can create, edit and archive.
- **AC2** — Reimporting unchanged seed data adds no duplicate entries.
- **AC3** — Validate serving, nutrients, price, sources, slot and conflicting tags. Filter by exact tag.
- **AC4** — Review at least 60 food records individually for the team’s internal check. Track the separate WBS 3.2 target of 60 **dishes** in the [data review](../../docs/data_sources_and_collection_guide.md#source-comparison).
- **AC5** — Renaming, repricing or archiving a food leaves the original menu intact.

## Success criteria

- **SC-301** — On the [two-day fixture](../acceptance-criteria/README.md#daily-goals), both menus meet their targets with zero shared dishes. A failed search adds zero plans.
- **SC-302** — Completing both days earns exactly two credits. Two submissions for the same final meal advance only once.

For independent checks, start with a saved profile for US-M01, an untouched menu for US-M02, a rest day with two meals for US-S01 or a disposable catalog entry for US-AD03.
