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

## Re-run on `dev` `0891410` after the review of PR #39 (2026-12-17)

Nguyên re-ran this branch at `6610bcf` on `dev` `ef64982` and found two lines of `pa5-verification.integration.test.ts` that no longer type-check, plus two checks that were too loose. The first results above are kept as they were (first run on `c154363`); the re-run is in logs `05` to `08`. While this was being fixed, PRs #44, #47, #48 and #49 were merged into `dev`, so the re-run was made on `dev` `0891410`.

What changed in the test file:

- The counter on the stale visit (task 2.4) now passes `"counter", "Pending Confirmation"` and asserts the reason `request_not_active`, so the case proves the visit is refused because the request moved to handover and not because the appointment changed. The reschedule (task 2.5) passes `"reschedule", "Confirmed"` and keeps its checks of the replacement, the history and the request status.
- The policy version lookup (task 2.2) writes and reads `topic = 'adoption'`.
- The notices after choosing one time (task 2.3) are checked by recipient: exactly one for the owner of that request and one for the shelter of that request, both for that request, and none for anyone else; the total of two alone is no longer the check.
- The two repeated-round tests (2.1 and 2.7) have a 60 second timeout. Under `SOAK_ROUNDS=50` the 2.7 test exceeded the 5 second default in one run on the merged tree (`TestTimeoutError`, first soak attempt); with the timeout the whole suite passes under 50 rounds.

Tested tree: `dev` at `0891410` merged into this branch, plus the test changes above (the SHA is on the PR). `docs/AI-LOG.md` had a conflict with `dev` earlier (PAW-95); both sides were kept, and the second merge of `dev` was clean.

| Check | Result | Log |
| --- | --- | --- |
| `vitest run` (web) | 58 files, 695 tests passed (9 of them in `pa5-verification`) | `05-rerun-web-tests.log` |
| Same with `SOAK_ROUNDS=50`, whole suite | 58 files, 695 tests passed (after the timeout change; the attempt before it had 1 timeout) | `06-rerun-soak-50-rounds.log` |
| H6 acceptance suite, run separately: `pnpm --filter web test --config acceptance/vitest.config.ts` (`acceptance/uc16.test.ts`, `acceptance/uc23.test.ts`) | 2 files, 20 tests passed; not counted in the 695 | `09-rerun-h6-acceptance.log` |
| `pnpm lint`, `typecheck`, `format:check`, `build` | all succeeded | `07-rerun-lint-typecheck-format-build.log` |
| `probe:access` on the production build, fresh database | 64 of 64 checks passed | `08-rerun-probe-access.log` |

Shared files changed on this version: `apps/web/src/integration/pa5-verification.integration.test.ts` and `docs/AI-LOG.md`. No application code changed.

Regression cases of later fixes, now in `dev`; PAW-101, PAW-102 and PAW-103 are included in the 695 web tests: PAW-101, answers bound to the current question (PR #47, `adoption-submission.integration.test.ts`); PAW-102, explicit intent for a different time (`appointment-intent.integration.test.ts`) and the reload of the screen after a conflict (PR #49, `actions.test.ts`); PAW-103, canonical intake id (PR #48); the updated H6 suite (PR #44, `docs/PA submission/PA5-2026/evidence/uc16-uc23/`). H6 is not part of the 695 web tests: it has its own config and was run separately (next row).

Not done: a browser click-through, and the review of this follow-up by a second person.
