## Context

Facts read from `dev` `ecc8acd` (`apps/web/src/modules/appointment/application/scheduling.ts`), not re-run here:

- Every action goes through `withAppointment`, which loads the request (`loadRequest`), checks the party, locks the appointment and calls the action's work function with `{ req, appt, party }`.
- `confirmAppointment` checks `ineligibility(type, req)` and `hasConfirmed(tx, requestId, type)` before writing.
- `declineAppointment` and `cancelAppointment` call only `refuse(ctx, action)`, which tests the appointment's own status and the party (`allowedActions`), never the request status.
- `proposeNewTime` checks the intent and status, `refuse`, then `ineligibility`, but not `hasConfirmed` for `counter`.
- `queries.ts` `listAppointments` hides `confirm`, `counter` and `reschedule` when the type is not eligible; it does not hide `decline` or `cancel` for an ended request.
- The domain already has `adoptionIneligibility` and `intakeIneligibility`; `RequestFacts` carries the adoption facts or the intake status.

AC18 (decline and cancel stay allowed on an active request even if the type is not eligible) must keep working, so decline and cancel cannot simply reuse `ineligibility`.

## Goals / Non-Goals

**Goals:**
- Decline and cancel refuse an ended request under the lock and write nothing.
- A counter is refused while another appointment of the same request and type is Confirmed, with a conflict and nothing written.
- The server and the screen offer the same actions.

**Non-Goals:**
- Cleaning or repairing existing rows; checking deployed data.
- Changing confirm, reschedule, propose or the withdrawal flow.
- New statuses, events, notification types, migrations or ports.

## Decisions

### D1. A separate "request ended" check, not `ineligibility`
Add one pure function in the domain, for example `isRequestEnded(req)`, listing the ended statuses already named in the main requirement "Ending a request ends its open appointments". Decline and cancel call it after `refuse` and before `move`. This keeps AC18 intact: eligibility of the type is still not required for decline and cancel. Alternative considered: reuse `ineligibility`; rejected because it would refuse a valid decline on an active request.

### D2. Counter checks `hasConfirmed` after permission, state and eligibility
In `proposeNewTime`, for `intent === "counter"` only, call `deps.repo.hasConfirmed(tx, req.requestId, appt.type)` after the status, `refuse` and `ineligibility` checks, in the same order as `confirmAppointment`, and before any write; if true return `conflict("confirmed_exists")`. For `reschedule` the Confirmed appointment is the one being changed, so no check is made. The order matters: an Approved for Handover request with a pending Visit B and a Confirmed Visit A must answer `request_not_active` (ineligible type), not `confirmed_exists` (acceptance test H6 UC16-08). The lock on the appointment plus the existing unique index on one Confirmed per request and type (`isUniqueViolation` maps to `confirmed_exists`) cover the race.

### D3. Same failure shape as today
A refused decline or cancel on an ended request returns the existing conflict reason `request_not_active` (the one confirm already returns for an ended request), and a refused counter returns the existing `confirmed_exists`. No new reason string is added; the screen copy for both already exists (`ui/copy.ts`). When a withdrawal wins a race, the decline sees a Cancelled appointment and returns `stale`, as before.

### D4. `queries.ts` follows the server
`listAppointments` also removes `decline` and `cancel` when the request has ended (when the request facts are passed in), and removes `confirm` and `counter` of a pending appointment when another appointment of the same type is Confirmed in the rows it just read (confirm is refused by the server in that case too). It does not hide `record_outcome` or `no_show`, which this change does not restrict. This is a convenience; the server checks remain the rule.

### D5. Tests first
Reproduce both defects as failing integration tests on a temporary database before the fix (insert the inconsistent rows directly), for adoption and intake, then fix. Keep the existing PAW-101, PAW-102 and AC18 tests unchanged.

## Risks / Trade-offs

- **Two PRs touch the same spec.** PR #51 and this change both edit `appointment-scheduling`. Mitigation: this change only adds a requirement and is applied after #51 merges.
- **Behavior change for a rare case.** A party that today can decline a leftover appointment on an ended request will get a refusal. That is the approved behavior (A3); the appointment is already unusable.
- **`hasConfirmed` adds one query to counter.** It is a single indexed lookup inside the transaction already open.
- **Unverified here.** The findings come from the reviewer's reproduction and from reading the code; the first task reproduces them.
