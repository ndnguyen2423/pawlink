# Make counter-proposal and reschedule explicit and refuse stale forms

## Why

PAW-102 (UC16-A4), found in the reschedule area while re-checking PAW-62 on `dev` at `0027a2b` and reproduced on a temporary PostgreSQL schema. On a valid request, Staff propose time A. The owner opens two tabs on the Pending Confirmation appointment. In the first tab they open the "propose another time" form. In the second tab they confirm A. Then they send time B from the old form. The server returns ok, cancels the confirmed A, creates a replacement, two events and a notification. The owner never chose to cancel a confirmed appointment.

The cause is that `NewTimeForm` sends no intent, and `proposeNewTime` decides between counter and reschedule from the state it reads at write time. A counter silently becomes a reschedule.

## What Changes

- The screen separates the two intents and sends the one chosen, plus the appointment state or version it displayed. The Confirmed variant says plainly that the current time is cancelled at once.
- The server keeps its own checks (permission, party, scope, type, request eligibility, state after the lock). It accepts a counter only on Pending Confirmation and a reschedule only on Confirmed. If the stored state or version differs from what the party saw, it returns a conflict before writing and the page reloads the current appointment. It never converts one intent into the other.
- Tests repeat the stale scenario for adoption and intake appointments, and keep valid counter and reschedule, an invalid time, AC18 and two parties acting at once.
- No new status, no migration, and no change to who may counter or reschedule.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `appointment-scheduling`: "Proposing a different time" now requires an explicit intent and a matching state, and refuses stale forms.

## Impact

`app/appointments/appointment-forms.tsx` (`NewTimeForm`), `app/appointments/actions.ts` (`newTimeAction`), `modules/appointment/application/scheduling.ts` (`proposeNewTime`), the appointment panel and copy, and tests in `appointment-scheduling.integration.test.ts` and `integration/`. Closes PAW-102.
