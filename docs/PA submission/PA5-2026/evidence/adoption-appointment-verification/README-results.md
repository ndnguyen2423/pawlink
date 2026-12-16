# PAW-62 verification results (adoption holds, appointment choices, handover)

Change: `adoption-appointment-verification`. Run on 2026-12-16 (ICT) on branch
`feature/PAW-62-adoption-appointment-verification`, cut from `dev` at `c154363`.
The tested tree is that commit plus the planning artifacts and the new test file
`apps/web/src/integration/pa5-verification.integration.test.ts` (uncommitted when run).

## Results

| Check | Result | Log |
| --- | --- | --- |
| Fresh database: migrations 0001 to 0006, then seed | applied, "seeded 24 pets and 5 accounts" | `00-fresh-database.log` |
| `vitest run` (web) | 44 files, 540 tests passed (531 on `dev` plus 9 new) | `01-web-tests.log` |
| Same with `SOAK_ROUNDS=50` | 540 tests passed | `02-soak-50-rounds.log` |
| `pnpm lint`, `typecheck`, `format:check`, `build` | all succeeded | `03-lint-typecheck-format-build.log` |
| `probe:access` on the production build, fresh database | 34 of 34 checks passed | `04-probe-access.log` |

## Scenarios (one test each, real composition roots, one database)

| Task | Scenario | Test |
| --- | --- | --- |
| 2.1 | Two Users apply: one holder, one Waitlisted; two Staff approving at once leave one holder (15 rounds, 50 under soak) | `hold and waitlist` |
| 2.2 | Policy v2 published while the v1 form is open: refused as `policy_changed`, nothing saved, earlier snapshot unchanged, fresh submission stores v2 | `policy changes while a form is open` |
| 2.3 | Choosing 1 of 3 times cancels the other two of that request and type; another request's pending visit unchanged; two notices (shelter and owner) | `choosing one of several times` |
| 2.4 | Pending visit left after Approved for Handover: confirm and counter refused, decline and cancel work | `a stale visit after approval for handover` |
| 2.5 | Reschedule, cancel and no-show: request stays Approved for Visit, pet stays On Hold | `reschedule, cancel and no-show keep the request` |
| 2.6 | Further review blocks the handover proposal; a conclusion citing the visit unblocks it; the original outcome is kept | `further review` |
| 2.7 | Completed and Adopted only after Staff confirms; the User cannot; repeated and concurrent confirmation give one effect and one notice (12 rounds, 50 under soak) | `the real handover` |

## Findings

No defect was found, so no product code was changed and no rule was raised for review.
During writing, one assertion of mine used a guessed notification type and would have
passed whatever happened; it was corrected to the real type `application_completed`
with an exact count of 1 before the logs above were taken.

Sensitivity check (not part of the logs): with the cancellation of alternative times
switched off in `scheduling.ts`, the 2.3 test failed as expected; the file was then restored.
Only that one rule was checked this way.

## Not covered

- No browser walk-through; the checks are use-case, database and HTTP (GET) checks.
- The policy was published by inserting a version row, as the existing tests do. The real
  publishing screen belongs to PAW-66 and is to be added after it merges.
- This run does not replace the independent black-box set of PAW-79.
