# Entity model

[Feature index](../README.md#feature-index) · [ORM models](../../apps/api/core/models.py) · [Migration history](../../docs/design/README.md#migration-checkpoints)

Start at **users**. Follow the orange lines from `users` to `meal_plans`, then to `meal_plan_items`. A user can have many plans. Each item can have at most one `meal_logs` entry because its ID is also the log's primary key. The diagram shows selected columns and all foreign keys.

![Fourteen application tables and their foreign keys](../../docs/design/diagrams/schema.png)

[Mermaid source](../../docs/design/diagrams/schema.mmd) · [Original Sprint 1 Figma proposal](https://www.figma.com/design/PeCVNPvqxn1UOfWI806p8F/Group-13---Sprint-1-Detailed-ERD?node-id=2-2)

## Accounts and health

| Entity | Table | Relationship and constraints |
| --- | --- | --- |
| Account | `users` | One Member or Admin identity with a normalized email and password hash. Administration grants account and catalog controls. Personal plans remain private. |
| Login session | `sessions` | An account can have several revocable sessions. Only the token digest is stored. |
| Health profile | `profiles` | Optional. The profile key is also the user key. Its current inputs affect TDEE. |
| Measurement | `measurements` | A dated height and weight pair used for BMI. History is indexed by owner, timestamp and ID. |

## Workouts

| Entity | Tables | Relationship and constraints |
| --- | --- | --- |
| Exercise | `exercise_categories`, `exercises` | A movement belongs to one category. |
| Workout plan | `workout_plans`, `workout_sessions` | An account can have one active plan with ordered sessions for its goal. |
| Prescription | `plan_items` | Each session saves the exercise name, instructions, media, sets, repetitions or time, and rest. |
| Workout completion | `workout_logs` | A user and session pair has at most one log. |

## Meals and daily progress

| Entity | Tables | Relationship and constraints |
| --- | --- | --- |
| Food | `foods` | A priced serving with nutrients and sources. Searchable ingredients can form a bundled portion. |
| Menu | `meal_plans`, `meal_plan_items` | Each dated plan saves a target and rule version. Slots and foods are unique within a menu. Items retain their original servings, nutrients and prices. |
| Meal completion | `meal_logs` | The saved item ID is the log’s primary key. |
| Demo day and streak | `users` and completion logs | The account’s activity date and consecutive credited days follow [US-S01](../003-meals-daily-goals/spec.md#us-s01). The login and measurement clocks remain independent. |

[Accounts](../001-accounts-health/spec.md) · [Workouts](../002-workout/spec.md) · [Meals](../003-meals-daily-goals/spec.md)
