## Why

The review of PR #51 (2026-12-18, on `65e04d1`) reproduced two server-side gaps on older data, on a temporary PostgreSQL with fake data against `dev` `ecc8acd`. In both, the screen and the confirm action refuse correctly, but another action does not, so a stale appointment can still change state:

1. **PAW-108.** A pending appointment proposed by Staff is left on an adoption request that is Withdrawn, Rejected or Closed, or on an intake request that is Withdrawn or Declined. Confirm is refused; independent decline and cancel both return ok and each write one event and one notification (`declineAppointment` and `cancelAppointment` in `modules/appointment/application/scheduling.ts`).
2. **PAW-109.** With appointment A Confirmed and B Pending Confirmation for the same request and type, confirming B is refused (`hasConfirmed`), but a counter of B succeeds: B becomes Declined, a pending C is created, with two events and one notification. Reproduced for an adoption visit and an intake handover (`proposeNewTime`).

Such data should not occur through the normal flows (withdrawing a request cancels its appointments in the same transaction), so the impact is on older or inconsistent data and on concurrent actions; no deployed data has been checked. The approved flow (A3 of the use cases UC15, UC16 and UC17) expects the server to decide under the lock, not the screen.

## What Changes

- `declineAppointment` and `cancelAppointment` check, under the appointment lock and before writing, that the request is still active; for an ended request they return a refusal and write no event and no notification.
- `proposeNewTime` with intent `counter` checks `hasConfirmed` for the request and type under the lock before writing; it returns a conflict and leaves A and B as they are. A reschedule of the Confirmed appointment itself stays allowed when the request is eligible.
- `queries.ts` stops offering the actions the server now refuses, so the screen and the server agree.
- A new requirement in `appointment-scheduling` states the ended-request rule. The counter rule is already written in the main spec by PR #51 (scenario "Counter while another time is already Confirmed") and is not repeated here.
- No change to the AC18 rule: decline and cancel stay allowed on an active request even when the Visit is no longer eligible.

## Capabilities

### New Capabilities
<!-- None. -->

### Modified Capabilities
- `appointment-scheduling`: adds the requirement that an ended request refuses decline and cancel of its appointments. (Written as an added requirement so it does not restate the text that PR #51 also changes.)

## Impact

- **Code:** `apps/web/src/modules/appointment/application/scheduling.ts`, `queries.ts`, and tests in `apps/web/src/modules/appointment` and `apps/web/src/integration`. No migration, no new port, no schema change.
- **Bounded contexts:** appointment only. The adoption and intake status facts already reach it through `RequestFacts`.
- **Permissions, statuses, privacy:** no new permission or status. Refused actions return the same "not available" answers as other stale actions and reveal nothing to a party without scope. An ended request still cancels its open appointments when it ends; this change protects data that was left behind.
- **Order of work:** PR #51 must be merged first, because both change `appointment-scheduling` and the counter rule lives in its main spec.
- **Jira:** PAW-108 (ended request) and PAW-109 (counter while another is Confirmed), each assigned to Phat-Trinh.
