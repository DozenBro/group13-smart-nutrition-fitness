# 002 · Workout planning

Reconstructed from `0aaab92` · [BR-002](../business-requirements/README.md#br-002) · [Plan](plan.md) · [Tasks](tasks.md)

## Functional requirements

- **FR-201** (S2-D02) — Only Admins maintain exercises and categories. Plans use active, approved exercises in active categories. Catalog changes preserve saved instructions, prescriptions and media links.
- **FR-202** (S2-D01) — Interleave categories for the chosen goal. Use distinct exercises within each session. Members generate the next plan explicitly. A replacement archives the prior plan.
- **FR-203** (S2-D03) — Allow only the next unfinished session on a training day, at most once per account per demo date. Rest days block new workouts. Replacing a plan or changing goals cannot reset that limit. [US-S01](../003-meals-daily-goals/spec.md#us-s01) owns the shared calendar and streak under FR-304.
- **FR-204** (S2-D04) — Review sources, movement, goals, prescriptions and media individually. Imported approval flags alone cannot establish human review.

| Goal | Sessions | Exercises per session | Sets | Reps or seconds per set | Rest |
| --- | --- | --- | --- | --- | --- |
| Weight loss | 4 | 5 | 3 | 15 reps or 40 s | 30 s |
| Muscle gain | 4 | 6 | 4 | 8 reps or 30 s | 90 s |
| Maintenance | 3 | 5 | 3 | 12 reps or 30 s | 60 s |

## User scenarios

### US-W01

**P1 · FR-202** — As a Member, I need a goal-based schedule to begin training.

- **AC1** — Given enough eligible exercises, when I choose any supported goal, then I receive a saved plan.
- **AC2** — Sessions and exercise prescriptions match the table above.
- **AC3** — Reject missing or invalid goals. On shortage, show required and available counts without replacing the plan.
- **AC4** — Reload restores the plan. Other accounts cannot read it.
- **AC5** — Preserve the original explanation across template changes. Older plans lacking it show the session count and identify the missing rule.

### US-W04

**P1 · FR-203** — As a Member, I need a reliable completion record to track progress.

- **AC1** — Given an eligible session, when its owner completes it, then the server dates the log. Reject archived plans and other users.
- **AC2** — Completion survives refresh.
- **AC3** — Retrying on the active plan returns the original log.
- **AC4** — A failed write leaves the session open for retry.
- **AC5** — Reject out-of-order or additional sessions under FR-203.

### US-AD02

**P2 · FR-201, FR-204** — As an Admin, I need to maintain the catalog. The seed already supports initial workouts.

- **AC1** — Given a category with active exercises, when I archive it, then the action is blocked. Otherwise support creation, listing, editing and archival of categories and exercises.
- **AC2** — Validate name, category, equipment, difficulty, instructions, unit, goals and source.
- **AC3** — Reject Member edits. Preserve saved items after Admin edits.
- **AC4** — Record individual reviews against SC-203.

## Success criteria

- **SC-201** — Independently generate all three templates from the seeded catalog without a health profile. Each session matches its row.
- **SC-202** — Two submissions for one eligible session produce one log. Changing goals permits zero additional workouts that day.
- **SC-203** — Record at least 40 individual reviews from 150 seeded exercises.
