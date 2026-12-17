# PAW-102 results (explicit intent for a different appointment time)

Change: `appointment-intent-guard`. Run on 2026-12-17 (ICT, +07) on branch
`feature/PAW-102-appointment-intent-guard`, cut from `origin/dev` at `aa847c2`. The tested tree is that
commit plus the files listed below (uncommitted when the checks ran).

## Reproduction first

`01-reproduction-before-fix.log`: with only the new tests added and the code unchanged, 10 of 22 failed
(5 for an adoption visit and the same 5 for an intake handover). A counter sent from a stale form after the
appointment was confirmed cancelled the Confirmed appointment and created a replacement, because the server
chose "reschedule" from the stored status. A counter naming a Confirmed appointment, a reschedule naming a
pending one, a state the party did not see, a missing intent and a confirm racing a counter were all accepted.

## Results

| Check | Result | Log |
| --- | --- | --- |
| `vitest run` (web) | 55 files, 651 tests passed | `04-web-tests.log` |
| `SOAK_ROUNDS=50 vitest run src/modules/appointment src/integration` (not the whole suite) | 10 files, 141 tests passed | `05-soak-50-rounds.log` |
| `pnpm lint`, `typecheck`, `format:check`, `build` | all succeeded | `07-lint-typecheck-format-build.log` |
| `probe:access` on the production build (after `db:migrate` and `db:seed`) | 57 of 57 checks passed (3 new) | `06-probe-access.log` |

## What changed

- `proposeNewTime(deps, actor, id, input, intent, expectedStatus)`: after the existing scope checks and the lock, it accepts `counter` only for Pending Confirmation and `reschedule` only for Confirmed, and only when the stored status is also the status the screen showed. Otherwise it returns `conflict("schedule_changed", { status })` before any write. It never turns one intent into the other. The old derivation `Confirmed ? reschedule : counter` is gone. Permission, party, eligibility and time validation run as before.
- `NewTimeForm` receives `intent` and `expectedStatus` from the panel (derived from the actions the domain allows and the appointment status), posts them as hidden fields, and shows a warning for a reschedule that the confirmed time is cancelled at once; the counter variant explains that the old proposal is recorded as declined. `newTimeAction` forwards them and the conflict message tells the user to look at the current appointment.
- Tests: 22 new integration tests in `appointment-intent.integration.test.ts` (11 cases, each run for an adoption visit and an intake handover); the 12 existing `proposeNewTime` calls pass the intent that matches the stored state through a new helper `currentIntent`; 3 new probe checks.
- The reason is named `schedule_changed` rather than `appointment_changed`: the existing notification exhaustiveness test scans source text for `appointment_*` strings and mistook the reason for a notification type. That scan is replaced by the PAW-94 change.

## Mutation checks

- Removing the guard and deriving the action from the stored status again makes 10 tests fail.
- Ignoring the expected status makes 4 tests fail (the unseen state and the malformed state).

## Not done by the assistant

- Review by Nguyên (task 1.1), opening the PR (task 3.2), and a browser click-through of the two tabs. The probe checks the rendered forms, not a click-through.
- Confirm, decline and cancel are unchanged: they already check the state under the lock.
