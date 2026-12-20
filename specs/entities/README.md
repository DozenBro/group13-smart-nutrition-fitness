# Domain vocabulary

Use these meanings when writing requirements. See the [ERD and migration notes](../../docs/design/README.md#data-model) for storage and keys.

| Concept | Meaning and relationship |
| --- | --- |
| Account | One Member or Admin identity. Administration grants catalog and account controls, never access to another person’s private plan. |
| Login session | A revocable sign-in belonging to an account. Several can exist at once. |
| Health profile | The account’s optional current inputs for estimating energy. |
| Measurement | One dated height and weight observation. BMI belongs to this pair. TDEE also depends on the current profile. |
| Exercise and category | A reusable movement belongs to one category. A prescription specifies sets, repetitions or time, and rest. |
| Workout plan | One goal and its ordered sessions. A workout session contains saved prescriptions. Its completion log records one performed session. |
| Food and portion | A priced serving with nutrients and sources. Ingredients can be searchable without qualifying as an entire meal. A bundled portion can combine several ingredients. |
| Menu | A dated meal plan. Each item captures a portion for a slot. A meal log records completion of that saved item. |
| Demo day | The account’s working date for meals and workouts. Real login and measurement timestamps are independent. |
| Streak | Consecutive fully credited demo days. Plan progress counts sessions, while logged calories sum completed items on the active menu. |

[Accounts](../001-accounts-health/spec.md) · [Workouts](../002-workout/spec.md) · [Menus and daily goals](../003-meals-daily-goals/spec.md)
