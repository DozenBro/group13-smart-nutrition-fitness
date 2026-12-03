# Group 13 Project Specification

**Smart Nutrition and Fitness System · Course checklist update · 3 December 2026**

This document defines the shared scope, architecture, roles, and workflow. Each sprint document contains its stories, acceptance criteria, API/schema changes, tasks, tests, and work log. Member names follow the roster below. Task acknowledgements, reviewer availability, and deadlines still need to be recorded in the relevant issues.

## Document Map


| File                               | Contents                                                                | Current status                                                   |
| ---------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------- |
| [PROJECT_SPEC.md](PROJECT_SPEC.md) | Shared goals, scope, architecture, and collaboration workflow           | Shared draft                                                     |
| [Sprint 1](sprints/SPRINT_1.md) | Accounts, profiles, measurements, BMI/TDEE, history and administration | Demonstrated on one machine. Second-machine setup and Member/Admin flows passed per the lead. Independent code review remains separate. |
| [Sprint 2](sprints/SPRINT_2.md) | Exercise catalog, workout plans, completion and streaks | Workout journey demonstrated after catalog import. |
| [Sprint 3](sprints/SPRINT_3.md) | Vietnamese foods, meal suggestions, integration and release | Food catalog available. Meal generation and recording pending. |

**Where to update information** — Update shared scope, architecture, and workflow here. Update story details and rules in the sprint that owns them. Later tasks should reference the original rule ID and document when reusing a rule.

**Starting Sprint 1:** each member reads their [first action](sprints/SPRINT_1.md#first-action-for-each-member), then the [implementation checklist](sprints/SPRINT_1.md#implementation-checklists) for their task. Tuấn Anh and the reviewers should also read the [database deliverables](sprints/SPRINT_1.md#database-deliverables-for-s1-03) before implementing S1-03.

## Problem statement

Generic meal plans can be difficult to follow when they assume foods or prices that do not match a Member's preferences and budget in Vietnam. Recording weight in one place, planning workouts in another and ticking off meals elsewhere also makes it hard to see progress or maintain a routine.

The course project brings these tasks into one web application. A Member should be able to follow a measurement through to a health estimate, choose a goal-based workout, request a suitable Vietnamese meal plan, and see which days they completed an activity. An Admin maintains accounts and the exercise and food catalogs. The original brief includes challenges. The team deferred them from this submission under D-04. [Original course brief](<Project Description.docx>) · [Delivery scope](#scope-and-delivery-plan)

## Product Goal

The web application lets Members save profiles and body measurements, view BMI and estimated energy expenditure, obtain workout plans and Vietnamese meal suggestions, and record completion to track habits. Admins manage accounts, exercises, and foods.


| User   | Goal                                                    |
| ------ | ------------------------------------------------------- |
| Member | Manage personal data, view plans, and record activities |
| Admin  | Manage accounts and catalog data                        |

Indicator calculations, plan selection, and streak updates are automated behavior inside the application. Actor definitions in use-case diagrams should match the team's system boundary.

## Scope and Delivery Plan


| Stage | Expected demonstration | Evidence at `5afbbf9` | WBS |
| --- | --- | --- | --- |
| Sprint 1 | Member records measurements, views BMI/TDEE and history. Admin manages accounts. | Installation and Member/Admin flows passed on Thắng’s machine per the lead. Defect fixes and independent code review are tracked separately. | 1.1–1.9 |
| Sprint 2 | Member receives a workout plan, completes a session and sees their streak. | Four sessions and a streak of one observed after exercise import. Shared account checks and human acceptance remain open. | 2.1–2.8 |
| Sprint 3 | Member receives and logs a meal within the agreed constraints. | Foods catalog and filters available. Recommendations, saved meal plans and combined streak remain pending. | 3.1–3.7 |
| Final acceptance | Repeatable local demo, user acceptance and handover. | Second-machine result reported by the lead. Final feature acceptance uses the tests for the delivered build. | 4.1–4.2 |

D-04 defers Challenges. Maps, ordering, wearables, payments, social networking, medical diagnosis and AI-generated plans also fall outside this submission.

Use the sprint order above to plan the handoff.

<a id="feature-priorities-for-team-confirmation"></a>
### Release priorities

Delivery order for this build is foundation, workout, then meals and integration. Tá Anh records any subsequent scope change against D-01.

| Order | Outcome to protect | Evidence for the demo |
| --- | --- | --- |
| 1 · Foundation | US-A01/A02, US-H01–H05 and US-AD01. A Member owns their data, can save measurements and see indicators and history. An Admin can manage account status. | Two fictional accounts, independently checked calculations, and a history that survives restart. |
| 2 · Workout | US-AD02, US-W01, US-W04 and US-S01. Use reviewed exercise data to generate a plan, record a session and explain the streak. | A prepared catalog, a saved plan and one completion counted once on that date. |
| 3 · Meals and integration | US-AD03, US-M01 and US-M02. Generate meals within the agreed energy, preference and budget rules and record completion against the shared streak. | A qualifying plan, a no-match result, and a day containing both a workout and a meal. These meal flows await implementation. |
| Deferred | US-C01 Challenges | Future backlog. No implementation or acceptance check for this submission. |

If time runs short, protect validation, account boundaries and the working journeys before visual polish. Tá Anh records any change to assessed scope with the reason and the person who agreed to it.

## Roles and Responsibilities

Member names were entered in this main specification and synchronized on 20 November 2026. This table is the source for names and role codes in the sprint specifications, execution guide, beginner PDF, Agile plan, and tool checklist. Keep A–F as stable role codes; show names in task assignments. Each owner acknowledges their task in its issue; reviewers confirm availability there. Everyone tests their own work and obtains another member's review before marking it complete.


| Role | Name         | Responsibility                             | Sprint 1 support                                                     |
| ---- | ------------ | ------------------------------------------ | -------------------------------------------------------------------- |
| A    | Tá Anh       | Requirements, profiles, BMI/TDEE           | Finalize acceptance criteria, formulas, and hand-calculated examples |
| B | Tuấn Anh | Backend, database, authentication | Design users/profiles/sessions, migrations, and ownership checks |
| C | Bảo | Interface and integration | Figma, forms, login screens, dashboard, and charts |
| D | Đạt | Sprint 2 workout module | Review edge cases, API tests, and access to other accounts' records |
| E | Thắng | Sprint 3 meal module | Review profile inputs, try user journeys, and prepare sourced data |
| F | Hưng | Setup, CI, deployment, and browser testing | Run on a second machine, retain CI links, and coordinate the demo |

AI supports the assigned member. Every task has a person responsible for explaining and verifying its result. The initial code was created with AI assistance. The team has yet to confirm attribution of implementation contributions to A–F.

## Architecture and Tools

```mermaid
flowchart LR
    U[Member or Admin] --> UI[React and Vite]
    UI -->|REST JSON| API[FastAPI and authorization]
    API --> H[Account and health routes]
    API --> W[Workout and food catalog routes]
    H --> DB[(PostgreSQL through SQLAlchemy)]
    W --> DB
```


| Area                          | Tools and status                                                                                   |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| Frontend                      | React + Vite, JavaScript, CSS, measurement form and history table available                        |
| Backend/API                   | Python + FastAPI + Pydantic, REST/JSON, Swagger UI                                                 |
| Database                      | PostgreSQL, SQLAlchemy models, Alembic migrations                                                  |
| Testing and CI                | pytest + FastAPI TestClient, successful GitHub Actions runs                                        |
| Additional design and testing | Figma, diagrams.net, and Playwright according to sprint tasks                                      |
| Startup and hosting | Windows local launcher and local PostgreSQL for the course demo (D-06). |

**Demonstrated application commit `5afbbf9` (29 November).** On one Windows machine, the backend suite passed 143 tests, the frontend built and both new tabs worked after catalog import. The lead subsequently reported a successful test on Thắng’s machine. [Verification record](testing/SPRINT_1_TEST_PLAN.md#verification-record) · [CI on the demonstrated commit](https://github.com/DozenBro/group13-smart-nutrition-fitness/actions/runs/46154159494)

### Why this architecture

- **React + Vite** keeps forms, charts and navigation in the browser. Saving a measurement and opening another screen can use the same API response without duplicating the BMI formula in JavaScript.
- **One FastAPI application** lets the group use its Python experience for validation and business rules. Swagger exposes the request and response so frontend and backend owners can agree on a contract before a screen is ready. Keeping health, workout and food routes in one application also gives the six-person team one API to run for the demo.
- **PostgreSQL, SQLAlchemy and Alembic** keep accounts, measurements, plans and logs linked by keys. A migration gives each teammate the same table structure. The group still needs to load catalog data on each demo machine.

<a id="open-decisions"></a>
## Decision register

The project lead confirmed the local release scope and core product rules on 3 December 2026. This register guides implementation. Test observations and individual reviewers’ conclusions belong in the sprint records.


| ID | Topic | Owner | Release decision | Rule or follow-up |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ---------------------------------------- | ----------------- |
| D-01 | Delivery scope | Tá Anh | Adopted 3 December | Prioritize accounts and health, then workouts, then meals. The team will demonstrate the working build locally. |
| D-02 | Health estimates | Tá Anh / Thắng | Adopted for the course build, 3 December | Use the [Mifflin–St Jeor calculation, activity codes and worked examples](handover/S1-07_HEALTH_HANDOVER.md). Ages 19–78 inclusive. Weight above 0 through 500 kg and height 50–250 cm, both to two decimal places. Members update age manually. Calculate using the latest profile and measurement. An unavailable estimate must leave saved BMI and history visible. |
| D-03 | Accounts and sessions | Tuấn Anh / Đạt | Adopted for the course build, 3 December | Normalize email, hash passwords with bcrypt and store only the session token hash. Bearer sessions expire after seven days. Logout revokes the session and locking an account revokes existing sessions. Local demo Admin uses the provisioning command. Enforce account and Admin permissions on the server across modules. Regression fixes and peer verification remain implementation work. |
| D-04 | Challenges (US-C01) | Tá Anh | Deferred by the project lead on 3 December | Outside this submission. Keep the story in the future backlog. |
| D-05 | Dates and edits | Tá Anh / Bảo | Adopted for the course build, 3 December | Use Vietnam time (UTC+7) for displayed activity dates and streak boundaries. Members may edit their profile. Saved measurements and completion logs are append-only. Credit the server date of completion once per member/day, with no backdating or undo. |
| D-06 | Demo environment | Hưng | Local only, confirmed 3 December | Run React, FastAPI and PostgreSQL on the demo computer. A public staging URL, hosting and domain are outside this delivery. |
| D-07 | Team assignments | All six members | Use the named owners and reviewers in the sprint tables. | Roster recorded 20 November. Owners report availability and actual review dates in their issues. |

For each decision, record its ID, the alternatives considered, the chosen rule and reason, the owner and reviewer, the actual date, and the stories or tests affected. A draft stays open until the decision maker confirms it. Update the register and the affected contract together.

**Example from the API contract.** The profile update requires age, sex used by the formula and activity level together so the calculation has a complete profile. A Member can still save measurements and view BMI before entering a profile. D-02 records the equation and supported inputs. [Profile API contract](design/SPRINT_1_API.md)

Workout/streak and meal decisions have separate tables in Sprints 2 and 3. Record decisions affecting multiple sprints here and link from the affected sprint documents. Retain existing IDs when renaming or moving content.

### What each member can take next

These assignments follow the project roster. Each owner confirms their reviewer and date under D-07. Record decisions in the relevant decision row and observations in the relevant sprint. Keep the result pending until the named person has done the work.

| Owner | What needs a person | Evidence to hand back |
| --- | --- | --- |
| Tá Anh | Maintain release scope and verify D-02 with Thắng. | Link the calculation review and any defects. |
| Tuấn Anh | **Team decision and code review.** Check the implementation against D-03. Trace which shared API routes enforce them with Đạt. | Chosen rules, reviewed commit, one finding or reason for approval, and issue for each remaining gap. |
| Bảo | **Browser test.** Use a fictional Member to save a measurement and check what the dashboard shows when the estimate cannot be calculated. Review the screen with Tá Anh. | Inputs, expected and actual history and estimate, commit and screenshot or test record. |
| Đạt | **Team decision and test.** Verify the streak date and repeat-completion rule with Tá Anh and Bảo (D-05 / S2-D03). Test it with an imported exercise catalog. | Agreed timezone and examples, then actual results for one completion, a repeat on the same date and a missed day. |
| Thắng | **Independent review and meal decisions.** Check Tá Anh’s TDEE examples by hand. Verify the calorie range, budget boundaries and no-match case (S3-D01 and S3-D02). | Independent expected values, reviewed commit and conclusion for D-02. Pass/fail results for the meal fixtures once implemented. |
| Hưng | **Demo preparation.** Use the local setup under D-06 and the run reported on Thắng’s computer. | Record the build used for the final demo and any new regression findings. |

## Definition of Done

Acceptance criteria (AC) define verifiable outcomes for each story. Implementation and technical tasks link to their verification results.

- [ ]  All acceptance criteria for the story or task have been checked.
- [ ]  Relevant tests pass, with the commit, command, result, or CI run recorded.
- [ ]  Another person has reviewed the work and recorded their name and conclusion in the PR or log.
- [ ]  The interface, API, and database work together for the relevant flow.
- [ ]  The specification, API/migrations, and instructions reflect applicable changes.
- [ ]  Member contributions and AI assistance accurately describe the work performed.

Use **Not started → In progress → In review → Done**. When using **Blocked**, record the question/error, person needed, and next diagnostic step. Assess progress using acceptance criteria and evidence. Planning tasks can finish while a software story remains in progress.

## Member and AI Workflow

Follow the [Git workflow guide](GIT_WORKFLOW.md) for commands, pull requests, review, merging, and conflict handling.

1. Take a task with an owner, reviewer, and expected outcome. Create or link its issue.
2. Read the main specification, sprint specification, acceptance criteria, and relevant decisions. Gather the necessary code and files.
3. Work on a task branch. Record assumptions and questions as they arise.
4. Verify each step. Update the relevant sprint log with actual results.
5. Open a PR linking the task/story, changes, tests, and points requiring review.
6. Obtain another member's review. Update status and evidence when the acceptance criteria and Definition of Done are met.

Use the team Git workflow for task branches and review. Members take responsibility for results obtained with AI and can explain their verification. Use fictional data in prompts and logs, removing credentials before sharing.

### Shared AI Prompt

```text
You are supporting Group 13's Smart Nutrition and Fitness project.
Read docs/PROJECT_SPEC.md and docs/sprints/SPRINT_[1|2|3].md.
Member: [name, role A–F]
Task / story / issue: [ID and link]
Starting commit: [commit]
Goal for this session: [one outcome]
Relevant acceptance criteria and decisions: [IDs and details]
Code, attempted commands, and errors: [relevant context]

Explain briefly and propose one small step with a way to verify it.
State assumptions and missing decisions that affect the current step.
At handover, record changed files, AI assistance, what the member verified,
commands executed, actual results, and the next step.
Use the sprint log template. Mark completion against evidenced criteria.
```

When switching AI tools or handing work to another person, provide the commit, task, completed work, test results, and blockers. The specifications provide shared context. Members and AI update logs for each session and compare them with commits/PRs to verify progress.

## Immediate Team Actions

Start with the [six named handoffs](#what-each-member-can-take-next). Link the decision or test record in the relevant sprint, then update its acceptance status. Tá Anh and Hưng reconcile dates and owners in the board and sprint records once members confirm them.

## Revision History and Sources


| Version | Date             | Change                                                                              | Confirmation                     |
| ------- | ---------------- | ----------------------------------------------------------------------------------- | -------------------------------- |
| 0.1     | 19 November 2026 | Initial combined Sprint 1 and shared workflow specification                         | Draft prepared with AI           |
| 0.2     | 19 November 2026 | Split the main and three sprint specifications, retaining Sprint 1 IDs and evidence | Draft awaiting team confirmation |
| 0.3     | 19 November 2026 | Translate repository documentation into English and update navigation links         | Translation awaiting team review |
| 0.4 | 20 November 2026 | Synchronize the roster across sprint assignments and planning artifacts | Names supplied by the user; task acknowledgements and reviews pending |
| 0.5 | 21 November 2026 | Link the sourced S1-07 TDEE proposal and integration handover | D-02 awaits team review; API/UI integration pending |
| 0.6 | 21 November 2026 | Link actionable Sprint 1 member/task checklists and database handoff requirements | Documentation clarified; task completion still requires verification/review |
| 0.7 | 21 November 2026 | Record S1-04 auth/profile API implementation; update D-03 to "implemented, awaiting confirmation" | Tuấn Anh's session; formal D-03 confirmation pending |
| 0.13 | 3 December 2026 | Add the original brief, feature priorities, architecture rationale and named decision/test handoffs. | Proposed priorities, independent checks and team decisions remain open. |
| 0.14 | 3 December 2026 | Set local release scope, defer Challenges, and record the health, account, workout and meal rules. | Project lead confirmed core rules and second-machine smoke-test scope. |

References include the [original project description](<Project Description.docx>), the Group 13 Agile workbook (`Sprint_Agile_Group13 1.xlsx`, converted from the original CSV), the project execution guide, the tool checklist, and repository code. The decision tables record the release rules. Changes after 3 December require an updated entry and affected tests.
