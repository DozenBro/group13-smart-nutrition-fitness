# Use cases

Each case describes the normal path and an alternative. Open its story IDs for the exact acceptance criteria. [Domain terms](../entities/README.md) · [Tests and results](../../docs/testing/TRACEABILITY.md#reading-the-matrix)

## UC-001

**Access an account** · [BR-001](../business-requirements/README.md#br-001) · [US-A01](../001-accounts-health/spec.md#us-a01) · [US-A02](../001-accounts-health/spec.md#us-a02)

A visitor registers, signs in and ends the session. A duplicate email blocks registration. A failed session check offers a retry.

## UC-002

**Understand a measurement** · [BR-001](../business-requirements/README.md#br-001) · [US-H01](../001-accounts-health/spec.md#us-h01) · [US-H02](../001-accounts-health/spec.md#us-h02) · [US-H03](../001-accounts-health/spec.md#us-h03) · [US-H04](../001-accounts-health/spec.md#us-h04) · [US-H05](../001-accounts-health/spec.md#us-h05)

A Member saves a reading, updates the profile, compares indicators and checks the chart. With no usable energy estimate, keep the saved reading and display BMI.

## UC-003

**Suspend access** · [BR-001](../business-requirements/README.md#br-001) · [US-AD01](../001-accounts-health/spec.md#us-ad01)

An Admin locks a Member and later restores access. Self-locking fails. After unlock the Member signs in again.

## UC-004

**Maintain exercises** · [BR-002](../business-requirements/README.md#br-002) · [US-AD02](../002-workout/spec.md#us-ad02)

An Admin reviews a source and updates the catalog for future sessions. Archive a category only after removing its active exercises.

## UC-005

**Follow a workout** · [BR-002](../business-requirements/README.md#br-002) · [US-W01](../002-workout/spec.md#us-w01) · [US-W04](../002-workout/spec.md#us-w04)

A Member chooses a goal, checks the guide and completes the next session. A shortage leaves the old plan intact. A rest day blocks a new session.

## UC-006

**Maintain foods** · [BR-003](../business-requirements/README.md#br-003) · [US-AD03](../003-meals-daily-goals/spec.md#us-ad03)

An Admin checks the portion and updates a food or archives it. Reject conflicting tags. Earlier menus retain their saved servings.

## UC-007

**Plan meals** · [BR-003](../business-requirements/README.md#br-003) · [US-M01](../003-meals-daily-goals/spec.md#us-m01)

A Member with an estimate sets a preference and daily budget, then reviews three portions. If no menu fits, keep the existing one. The first meal log locks the menu until the account day changes.

## UC-008

**Complete a day** · [BR-004](../business-requirements/README.md#br-004) · [US-M02](../003-meals-daily-goals/spec.md#us-m02) · [US-S01](../003-meals-daily-goals/spec.md#us-s01)

A Member records meals and any required session in either order. The final action opens the next day. A failed save can be retried. A duplicate cannot earn another day.
