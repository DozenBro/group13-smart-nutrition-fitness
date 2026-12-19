# Requirements and acceptance evidence

The matrix links the **15 in-scope stories** to representative tests of application `a9d2a5f`. Use [the workbook](../GROUP_13_PLAN.xlsx) to record actual human results in the Acceptance sheet. A passing automated check does not sign off a story. U11 repeats setup, persistence and the main journeys on a second machine. U12 records review and release approval.

Test names below are exact pytest functions. Run the full suite from the repository root with `.\.venv\Scripts\python.exe manage.py test`. To isolate a case on Windows, set `$env:PYTEST_ADDOPTS = '-k test_two_tabs_finish_last_rest_day_meal_once'`, run the same command, then remove that temporary filter with `Remove-Item Env:PYTEST_ADDOPTS`. Use only the isolated test database.

## Sprint 1

[Stories and criteria](../sprints/SPRINT_1.md) · [Worked examples and manual tests](SPRINT_1_TEST_PLAN.md)

| Story and AC | Behavior and implementation | Representative passing tests or screen evidence | Human check |
| --- | --- | --- | --- |
| US-A01 AC1–2 | [Register a unique Member](../../apps/api/accounts/auth.py) | [test_register_creates_member, test_register_normalizes_email_case, test_register_rejects_duplicate_email](../../apps/api/tests/test_auth.py) | U01 |
| US-A01 AC3–4 | [Hash credentials](../../apps/api/accounts/passwords.py) and deny role assignment | [test_password_validation_rejects_nul_without_echoing_input, test_register_rejects_admin_role_attempt](../../apps/api/tests/test_auth.py) | U01 and inspect hash storage |
| US-A02 AC1–3 | [Login, restore and revoke a tab session](../../apps/web/src/main.jsx) | [test_login_returns_token, test_login_wrong_password_returns_401, test_logout_revokes_current_session_only](../../apps/api/tests/test_auth.py) | U01, U04. Check expiry and interrupted logout separately |
| US-A02 AC4–5 | [Enforce roles](../../apps/api/core/dependencies.py) | [test_list_users_requires_auth, test_list_users_member_denied](../../apps/api/tests/test_admin.py) | U04, U10 |
| US-H01 AC1–4 | [Validate profile changes for the account](../../apps/api/accounts/profiles.py) | [test_profile_put_creates_then_updates, test_profile_put_leaves_existing_unchanged_on_422, test_profile_scoped_to_authenticated_user](../../apps/api/tests/test_profiles.py) | U02. Refresh after invalid edits |
| US-H02 AC1–4 | [Store measurements by owner and time](../../apps/api/health/measurements.py) | [test_save_then_read, test_invalid_input_does_not_save](../../apps/api/tests/test_measurements.py), [test_cannot_supply_other_user_id](../../apps/api/tests/test_permissions.py) | U02, U03, U11 |
| US-H02 AC5 | [Retain history if the estimate fails](../../apps/web/src/features/health/MeasurementsView.jsx) | [test_unavailable_tdee_preserves_measurement_and_bmi](../../apps/api/tests/test_permissions.py) and Edge retry | U03. Repeat failed save and count rows |
| US-H03 AC1–4 | [Compute and round BMI](../../apps/api/health/calculations.py) | [test_bmi_known_example](../../apps/api/tests/test_measurements.py), [Progress](screens/progress.png) | U02. Second calculation by Thắng |
| US-H04 AC1–4 | [Estimate TDEE or explain missing inputs](../../apps/api/health/estimates.py) | [test_male_worked_example_for_each_activity, test_female_worked_example](../../apps/api/tests/test_health.py), [test_estimate_returns_missing_fields_when_profile_incomplete](../../apps/api/tests/test_permissions.py) | U02 and independent review of H-01 and H-02 |
| US-H05 AC1–4 | [Display history in time order](../../apps/web/src/features/health/HistoryChart.jsx) | [test_newest_first_and_limit](../../apps/api/tests/test_measurements.py), [mobile](screens/mobile.png), Edge retry | U03, U11. Compare account tabs |
| US-AD01 AC1–2, AC5 | [Admin listing and access](../../apps/api/accounts/admin.py) | [test_list_users_admin_allowed, test_list_users_member_denied](../../apps/api/tests/test_admin.py) | U04. Check response omits credential fields |
| US-AD01 AC3–4 | [Lock, revoke and unlock](../../apps/api/accounts/admin.py) | [test_lock_during_password_check_prevents_session_creation, test_unlock_allows_login_and_preserves_data](../../apps/api/tests/test_admin.py) | U04 |

## Sprint 2

[Stories and criteria](../sprints/SPRINT_2.md) · [Seven-day view](screens/demo-week.png)

| Story and AC | Behavior and implementation | Representative passing tests or screen evidence | Human check |
| --- | --- | --- | --- |
| US-AD02 AC1–3 | [Manage categories and exercises](../../apps/api/workouts/routes.py) | [test_admin_category_and_exercise_crud, test_exercise_validation, test_member_cannot_use_admin_apis, test_catalog_edits_do_not_change_existing_plans](../../apps/api/tests/test_workout_api.py) | U05 |
| US-AD02 AC4 | [Import the catalog](../../manage.py) | [test_seed_import_is_repeatable](../../apps/api/tests/test_workout_api.py) checks import only | Exercise checks. Review 40 entries individually |
| US-W01 AC1–3 | [Choose a goal template and reject shortages](../../apps/api/workouts/planner.py) | [test_plan_matches_template, test_plan_units_and_determinism](../../apps/api/tests/test_workout_logic.py), [test_insufficient_exercises_gives_clear_message](../../apps/api/tests/test_workout_api.py) | U05 |
| US-W01 AC4–5 | [Read a saved plan](../../apps/api/workouts/routes.py) | [test_only_the_owner_can_read_a_plan, test_saved_plan_keeps_its_explanation_after_rule_change](../../apps/api/tests/test_workout_api.py) | U05, U11 |
| US-W04 AC1–3 | [Complete one owned session](../../apps/api/workouts/routes.py) | [test_completion_is_saved_and_persists, test_repeat_completion_creates_one_log, test_only_the_owner_can_complete_a_session](../../apps/api/tests/test_workout_api.py) | U06. Repeat the same session in two tabs |
| US-W04 AC4–5 | [Roll back failed writes and date the log](../../apps/api/workouts/routes.py) | [test_save_failure_is_not_reported_as_success, test_rest_after_day_seven_and_dated_logs](../../apps/api/tests/test_workout_api.py) | U06 |
| US-S01 AC1–3 | [Advance one day when the goals are met](../../apps/api/routine.py) | [test_account_day_requires_all_meals_and_alternates_training_and_rest, test_two_tabs_finish_last_rest_day_meal_once](../../apps/api/tests/test_meals.py) | U06, U08, U09 |
| US-S01 AC4–5 | [Retain progress across logins and handle gaps](../../apps/api/routine.py) | [test_activity_today, test_account_clock_and_streak](../../apps/api/tests/test_routine.py), [test_only_next_session_once_even_after_goal_change](../../apps/api/tests/test_workout_api.py) | U09, U11 |

## Sprint 3

[Stories and criteria](../sprints/SPRINT_3.md) · [No matching menu](screens/no-match.png)

| Story and AC | Behavior and implementation | Representative passing tests or screen evidence | Human check |
| --- | --- | --- | --- |
| US-AD03 AC1, AC3, AC5 | [Manage foods without rewriting history](../../apps/api/nutrition/foods.py) | [test_admin_permissions_validation_and_archival](../../apps/api/tests/test_foods.py), [test_seeded_plan_totals_no_match_history_and_ownership](../../apps/api/tests/test_meals.py) | U10 |
| US-AD03 AC2, AC4 | [Import and validate portions](../../apps/api/nutrition/seed_foods.py) | [test_catalog_sources_portions_and_preference_metadata](../../apps/api/tests/test_meals.py) checks structure only | Food checks. Review 60 rows and bundled portions |
| US-M01 AC1–4 | [Match slots, energy and budget](../../apps/api/nutrition/planner.py) | [test_calorie_boundaries_and_exact_budget, test_requires_session_measurements_profile_and_valid_inputs, test_exclude_ineligible_dishes](../../apps/api/tests/test_meals.py) | U07, U09 |
| US-M01 AC5 | [Restrict plan history to the owner](../../apps/api/nutrition/meals.py) | [test_seeded_plan_totals_no_match_history_and_ownership](../../apps/api/tests/test_meals.py) | U10, U11 |
| US-M02 AC1–2 | [Reject stale plans and duplicate credit](../../apps/api/nutrition/meals.py) | [test_replacement_rules_and_stale_plan, test_simultaneous_completion_and_retries](../../apps/api/tests/test_meals.py) | U08 |
| US-M02 AC3–4 | [Update daily progress and current calories](../../apps/web/src/shared/routine.js) | [test_failed_transaction_does_not_count_meal, test_two_tabs_finish_last_rest_day_meal_once](../../apps/api/tests/test_meals.py), [Node cases](../../apps/web/tests/daily-summary.test.js) | U08, U09 |

US-M02 AC5 excludes undo and backdating under D-05. US-C01 is deferred under D-04. Neither is counted as a passing feature. The [team review record](../GROUP_13_PLAN.xlsx) separates technical evidence from individual acceptance.
