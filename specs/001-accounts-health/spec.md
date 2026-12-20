# 001 · Accounts and health

Reconstructed from `0aaab92` · [BR-001](../business-requirements/README.md#br-001) · [Plan](plan.md) · [Tasks](tasks.md)

## Functional requirements

- **FR-101** Register Members by unique normalized email.
- **FR-102** Authenticate each session and enforce roles.
- **FR-103** Maintain one health profile per account.
- **FR-104** Append validated measurements to private histories.
- **FR-105** Calculate BMI independently of profile completeness.
- **FR-106** Estimate daily energy from the latest measurement and current profile.
- **FR-107** Display weight and BMI trends.
- **FR-108** Let Admins suspend and restore access.

## User scenarios

Each Given/When/Then example is an independent check using fictional accounts.

### US-A01

**P1 · FR-101** — New users need accounts to save private data.

- **AC1** — Given an unused email, when registering with an 8–128 character password without NUL, then the Member can sign in.
- **AC2** — Reject duplicates regardless of case.
- **AC3** — Store only password hashes. Exclude credentials from logs and rejected inputs from registration and login validation messages.
- **AC4** — Reject attempts to register as Admin.

### US-A02

**P1 · FR-102** — Members need control over access to their records.

- **AC1** — Given valid credentials, when a Member signs in and refreshes, then the tab stays authenticated until logout, revocation or seven-day expiry.
- **AC2** — Wrong passwords and unknown accounts yield the same error.
- **AC3** — Logout revokes only this session. On interruption, clear the tab and warn that revocation is unconfirmed.
- **AC4** — Missing or invalid sessions return 401 on protected routes. A session expires at the exact seven-day mark.
- **AC5** — Member requests for Admin actions, including food writes, return 403.

### US-H01

**P1 · FR-103** — Members need profile inputs for energy estimates.

- **AC1** — Members update their age manually. Accept age 19–78, male or female for the equation and one of [five activity levels](#calculation-rules).
- **AC2** — Given valid inputs, when saved and reloaded, then all three values persist.
- **AC3** — Invalid edits show an error and preserve previous values.
- **AC4** — Supplying another account ID cannot expose or modify its profile.

### US-H02

**P1 · FR-104** — Members need reliable readings for both indicators.

- **AC1** — Each record has an owner and real server timestamp.
- **AC2** — Given a saved reading, when the app restarts, then the reading survives refresh.
- **AC3** — Reject values outside 0 < weight ≤ 500 kg and 50 ≤ height ≤ 250 cm, or beyond two decimal places.
- **AC4** — The session determines ownership. Reject unexpected owner IDs.
- **AC5** — A failed save preserves prior rows. Estimate failure leaves saved rows visible.

### US-H03

**P1 · FR-105** — Members need immediate feedback before completing a profile.

- **AC1** — Given 70 kg and 175 cm, when viewing Progress, then BMI reads 22.86.
- **AC2** — Apply the [BMI formula and rounding rule](#calculation-rules).
- **AC3** — Each tab shows its Member’s latest BMI or prompts for a first reading.
- **AC4** — Independently verify the limits and both worked examples.

### US-H04

**P1 · FR-106** — Members need TDEE to generate menus.

- **AC1** — Apply [D-02 inputs, Mifflin–St Jeor equation, factors and rounding](#calculation-rules).
- **AC2** — Unit tests must reproduce [H-01 and H-02](../../docs/testing/TRACEABILITY.md#calculation-examples).
- **AC3** — Given a reading, when profile inputs are missing or resting energy is nonpositive, then retain BMI and history, withhold TDEE and explain what to check.
- **AC4** — Label the estimate in kcal/day.

### US-H05

**P2 · FR-107** — Members compare changes after collecting multiple readings.

- **AC1** — Show only the tab’s account history.
- **AC2** — Given consecutive readings of 69 and 70 kg, when viewing Progress, then the table starts at 70 and the chart runs from 69 to 70 with units.
- **AC3** — Reload restores saved rows and charts.
- **AC4** — Distinguish loading, empty and failed reads. Estimate errors preserve history.

### US-AD01

**P1 · FR-108** — Admins need to block access without losing data.

- **AC1** — List statuses and allow locking and unlocking other accounts.
- **AC2** — Deny Members account administration with 403.
- **AC3** — Given active sessions, when an Admin locks the account, then revoke them and block new logins, including concurrent attempts.
- **AC4** — Unlock permits fresh login and restores records. Old sessions stay revoked.
- **AC5** — Listings omit passwords and hashes.

## Calculation rules

D-02 uses the latest valid measurement and the current profile. Compute BMI even if the profile is incomplete. Round each final indicator half up to two decimals.

- **BMI** = weight in kg / (height in metres)².
- **Resting energy** = 10 × kg + 6.25 × cm − 5 × age + coefficient. Use +5 for male and −161 for female. [Mifflin–St Jeor source](https://pubmed.ncbi.nlm.nih.gov/2305711/)
- **TDEE** = unrounded positive resting energy × activity factor, in kcal/day. See [US-H04 AC3](#us-h04) when an estimate is unavailable.

| Sedentary | Lightly active | Moderately active | Active | Very active |
| --- | --- | --- | --- | --- |
| 1.2 | 1.375 | 1.55 | 1.725 | 1.9 |

## Edge cases

Test expired sessions, interrupted logout and nonpositive resting energy independently of the normal path (US-A02 AC1–4, US-H04 AC3).

## Success criteria

- **SC-101** Zero unauthorized records across two accounts. Locking leaves zero valid sessions for the target.
- **SC-102** Both examples match to two decimals. Invalid height adds zero records.
