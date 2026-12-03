# Project status and demo evidence

**3 December 2026.** The workout and food screens are on `main` at `5afbbf9`. A one-machine Edge run demonstrated workout generation and completion after loading the exercise catalog. The lead later reported a successful run on Thắng’s computer. See the Sprint 1 test record for its scope. [Merge commit](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/5afbbf96ed8d1f500317a211487d25b0d0fe7a92) · [Definition of Done](PROJECT_SPEC.md#definition-of-done)

**Local release decisions, 3 December.** Thắng’s computer passed installation, startup and the Sprint 1 Member/Admin flows, as reported by the project lead on 3 December. The run date, build and individual step logs were not supplied. Challenges are deferred. Meal generation remains implementation work. [Decision register](PROJECT_SPEC.md#open-decisions)

## What can we demonstrate?

The 29 November run used Edge, the application and a fresh, isolated PostgreSQL database on one machine.

| Database state | Action in the app | Observed result |
| --- | --- | --- |
| After migration and `manage.py seed-demo` only | Open Foods and request a `weight_loss` workout plan | The food list was empty. With zero exercises available, plan generation returned HTTP 422. |
| After importing 150 exercises and 755 foods | Open both catalogs | Each screen showed the first 100 entries by default. |
| Same imported data | Generate a `weight_loss` plan and mark one session complete | The plan had four sessions. Completing one produced a one-day streak. |
| Same imported data | Set the maximum food price to 20,000 VND | The food screen returned entries within the price filter. |

## Repository and verification

PR #15 merged on 28 November. GitHub Actions succeeded on the merge commit. The 29 November local test run recorded **143 passed with one warning**. The browser observations above apply to that commit. [PR #15](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15) · [CI run 46154159494](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/46154159494)

## Reader review findings

On 3 December, the six sampled GitHub PRs (#2, #6, #9, #12, #14 and #15) each showed zero submitted reviews. Offline review is unknown. A teammate who reviewed a change can record the commit, what they checked and their conclusion. [Team review workflow](GIT_WORKFLOW.md)

## Open defects

| Gap affecting the handoff | Suggested owner and next check |
| --- | --- |
| Workout access and food administration still need consistent session and role checks before acceptance. | Tuấn Anh and Đạt can align workout access with the shared session rules. Thắng can verify that only an Admin can change the food catalog. [Workout criteria](sprints/SPRINT_2.md) · [Food administration criteria](sprints/SPRINT_3.md) |
| A dashboard estimate failure can obscure saved measurements. | Bảo can check that a Member still sees their saved history and a clear estimate status when the estimate is unavailable. [Dashboard criteria](sprints/SPRINT_1.md) |
| The default screens expose only part of each catalog, and dietary labels need review before they guide meal choices. | Đạt and Thắng can verify access to entries beyond the first 100. Thắng and Tá Anh can check ingredient-based labels against the source data. [Data collection guide](data_sources_and_collection_guide.md) |

## Next handoffs

- **Hưng with Bảo.** Prepare the local demo using the run reported on Thắng’s computer and repeat the affected checks after any release fixes. [Sprint 1 test record](testing/SPRINT_1_TEST_PLAN.md)
- **Story owners and reviewers.** Record the outcome of each open check against its acceptance criterion and identify any decision that still needs the team. [Member assignments](PROJECT_SPEC.md#what-each-member-can-take-next) · [Definition of Done](PROJECT_SPEC.md#definition-of-done)
