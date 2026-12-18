# appointment-consistency-guards (PAW-108, PAW-109): results

Branch `feature/PAW-108-PAW-109-appointment-guards`, cut from `origin/dev` `9993052`. All results below were observed on 2026-12-18 on this branch with a local PostgreSQL 18 (Docker). Browser click-through: not done.

## Reproduction before the fix (task 2)

The new file `apps/web/src/modules/appointment/infrastructure/appointment-guards.integration.test.ts` was run before any code change: 15 of its 21 tests failed and 6 passed. The failures showed the reviewer's findings on this code:

- decline and cancel returned ok on a leftover appointment of an ended request (adoption Rejected, Withdrawn, Closed, Completed; intake Received, Declined, Withdrawn, Closed), and the actions were offered on the screen;
- a counter of B returned ok while A of the same request and type was Confirmed (adoption visit and intake handover), and the screen offered counter and confirm.

The 6 passing tests are the behaviors that must stay: decline and cancel on an active request whose type is no longer eligible (AC18), reschedule of the Confirmed appointment, and a counter when nothing is Confirmed.

## After the fix

| Check | Result | Log |
| --- | --- | --- |
| `vitest run` (web) | 64 files passed, 1 skipped; 827 tests passed, 10 skipped | `01-web-tests.log` |
| Same with `SOAK_ROUNDS=50`, first run | 1 failure: a 5 second timeout in `appointment-intent` "confirm and counter at once"; 826 passed | `02a-soak-50-rounds-default-timeout.log` |
| Same on `dev` without this change, `appointment-intent` only | the same test fails the same way (timeout at 5 s); a second run also had a second failure, a 1 second one, in "a counter on a Confirmed appointment and a reschedule on a pending one are refused" (not investigated) | not saved |
| Same with `SOAK_ROUNDS=50` after setting `testTimeout` 60 s when `SOAK_ROUNDS` is set (`vitest.config.ts`) | 64 files, 827 tests passed | `02-soak-50-rounds.log` |
| `pnpm lint`, `typecheck`, `format:check`, `build` | succeeded | `03-lint-typecheck-format-build.log` |
| `probe:access` on the production build (`next start -p 3100`, after `db:migrate` and `db:seed`) | 64 of 64 passed | `04-probe-access.log` |

## What was not done

- No browser click-through of the three manual steps in the pull request.
- The second flaky failure on `dev` (1 second, in the intent test) was seen once and not investigated; it did not recur in the soak runs on this branch.
- No deployed data was checked.
