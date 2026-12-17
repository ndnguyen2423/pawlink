# PAW-103 results (all-or-nothing intake receipt)

Change: `intake-receipt-atomicity`. Run on 2026-12-17 (ICT, +07) on branch
`feature/PAW-103-intake-receipt-atomicity`, cut from `origin/dev` at `fee5607`. The tested tree is
that commit plus the files listed below (uncommitted when the checks ran).

## Reproduction first (task 2.1)

`01-reproduction-before-fix.log`: with only the new tests added and the code unchanged, 4 of the 6 new
tests failed (a Confirmed Intake Handover of another shelter leaves the request Received without a pet;
a refused appointment update is skipped; retry and concurrent confirmation hit the same state). The other
2 passed already (direct receipt, notification failure), which shows the existing behaviour that must stay.

## Results

| Check | Result | Log |
| --- | --- | --- |
| `vitest run` (web) | 54 files, 629 tests passed | `04-web-tests.log` |
| `SOAK_ROUNDS=50 vitest run src/modules/intake` (intake files only, not the whole suite) | 3 files, 61 tests passed | `05-soak-50-rounds.log` |
| `pnpm lint`, `typecheck`, `format:check`, `build` | all succeeded | `07-lint-typecheck-format-build.log` |
| `probe:access` on the production build (after `db:migrate` and `db:seed` on the local database) | 54 of 54 checks passed | `06-probe-access.log` |
| Read-only consistency query on the local database | 0 rows for all four findings | `02-consistency-check.sql`, `03-consistency-check-local.log` |

The consistency query only selects. Nothing was repaired. The local database is a development copy with
seed data, so 0 rows says nothing about other environments; the team can run the same file elsewhere.

## What changed

- `modules/intake/application/use-cases.ts`: `confirmReceived` checks the open linked appointments through the appointment contract before writing, and throws an internal `ReceiptRefused` inside the transaction when the appointment step refuses after the status and history were written. The error is caught outside `deps.run`, so the transaction rolls back and the caller gets the refusal.
- `modules/appointment/application/contracts.ts`, `lifecycle.ts`: new `intakeScopeConsistent` (locks and reads the open appointments, changes nothing). `completeIntakeHandover` checks every open row against the actor's shelter instead of the first one, and returns a stale conflict instead of skipping a failed update.
- Tests in `modules/intake/infrastructure/intake-handover.integration.test.ts` (6 new, describe "all-or-nothing receipt (PAW-103)").

## Mutation checks

- Replacing the `throw` with `return completed` makes "a failed update of a linked appointment ends the receipt" fail; the other tests still pass because the pre-check refuses first.
- Disabling the pre-check leaves all 20 tests passing, because the rollback also leaves nothing behind. So the two layers are each exercised, the rollback by the failed-update, notification and pet-creation tests.

## Not done by the assistant

- Review by Nguyên (task 1.1) and opening the PR (task 4.2).
- Closed appointments (Completed, Cancelled, Declined, No-show) of another shelter are not checked: they are history and the receipt cannot change them.
