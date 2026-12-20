# Sprint 3 · Vietnamese meals and local release

**Goal** — A Member uses the [Sprint 1 estimate](SPRINT_1.md) to plan meals and records them alongside [Sprint 2 workouts](SPRINT_2.md). Admins maintain the catalog.

**Outcome** — The meal flow is implemented. WBS 3.1–3.7 includes the remaining catalog review. The team records final acceptance under WBS 4.1–4.2. Challenges are deferred.

[Assignments](#tasks-and-assignments) · [Stories and criteria](../../specs/003-meals-daily-goals/spec.md) · [Technical tasks](../../specs/003-meals-daily-goals/tasks.md) · [Test evidence](../testing/TRACEABILITY.md#sprint-3)

## Tasks and Assignments

| Task | Owner / reviewer | Delivery and review |
| --- | --- | --- |
| S3-01 · Rules and fixtures | Thắng + Bảo / Tá Anh | Implemented. See [US-M01](../../specs/003-meals-daily-goals/spec.md#us-m01). |
| S3-02 · Food API, schema and seed | Thắng + Tuấn Anh / Đạt | Implemented. Record the human food review. |
| S3-03 · Selection and saved plans | Thắng + Bảo / Đạt | Implemented and tested. |
| S3-04 · Completion and combined streak | Thắng + Đạt / Tuấn Anh | Implemented and tested. |
| S3-05 · Challenges | Future backlog | US-C01 deferred under [D-04](../PROJECT_SPEC.md#decision-register). |
| S3-06 · Regression | Hưng + team / Tuấn Anh | Automated and browser checks passed locally. |
| S3-07 · Setup and demo | Hưng + Tá Anh / Bảo | [Setup and recovery instructions](../../README.md#local-backup-and-recovery) tested locally. |
| S3-08 · Final acceptance | Hưng + Tá Anh / team | Report, demo, test matrix and U01–U12 prepared. Team records actual results, feedback, reviewed SHA and tag. |

## Demo walkthrough

Follow [U06–U09 on a fresh account](../../specs/acceptance-criteria/README.md#daily-goals). If you already finished U06, continue at U07. For U10, use a second tab as Admin to add, edit and archive a fictional food. Check that Member controls are read-only and saved meals retain their original prices.

## Testing and Review

Use U07–U10 for menu selection, completion and Admin access. Hưng coordinates U11–U12 with Tá Anh. Record tester, machine, commit, actual results and peer review in the [workbook](../overall/GROUP_13_PLAN.xlsx) and follow the [release checklist](../DEMO.md#release-checklist).

<details>
<summary>AI assistance and handover history</summary>

- **S3-LOG-001** — Reviewed the [catalog groundwork](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/6) and [screen](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/15).
- **S3-LOG-002** — AI-assisted testing from `59d8c03` covered menu generation, retry, Admin editing, catalog pagination and mobile layouts. A separate database restore matched counts and checksums across 14 tables.
- **S3-LOG-003** — [PR #20](https://github.com/DozenBro/group13-smart-nutrition-fitness/pull/20) integrated account demo days, the new folder structure and [candidate checks](../testing/TRACEABILITY.md#verification-record).

</details>
