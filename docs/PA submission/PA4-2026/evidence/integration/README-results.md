# PA4 Part E: integration and verification results

- Change: `pa4-integration-verification` (PAW-53), executed by Phat-Trinh, reviewer Duc Nguyen.
- Branch and commit: `feature/PAW-50-add-deployment-diagram` at `254fecd`. The working tree also holds the PAW-53 test additions (listed under "Changes made while verifying"), which are not yet committed.
- Run date: 2026-12-04, local time zone UTC+07. Machine: macOS, Node v24.10.0, PostgreSQL 18.6 in Docker.
- Method: every result below was produced by running the command named in the evidence column. Nothing here was written from memory. Results are at test level (automated), not a manual click-through; see "Known gaps".

## Environment evidence

| File | What it shows |
| --- | --- |
| `00-environment.log` | Commit, install, `pnpm db:up`, migrations and seed on the existing local database |
| `01-clean-database.log` | A brand-new database: migrations 0001-0005 applied in order, seed run, start state checked (2 shelters, 3 Staff, 2 Users, pet P Published and Available, 2 simulated intake requests, 0 applications, 0 appointments) |
| `02-full-suite.log` | Full Vitest suite: 41 files, 500 tests, all passed |
| `03-lint-typecheck-build.log` | `pnpm lint`, `pnpm typecheck`, `pnpm build` all succeeded |
| `04-soak-50-rounds.log` | The concurrency tests re-run with 50 rounds (`SOAK_ROUNDS=50`): 5 files, 114 tests passed. It also records one failed first attempt (see below) |
| `05-probe-access.log` | `pnpm probe:access` against a production build (`next start`): all 34 HTTP checks passed |

## Acceptance cases 01-15

Result key: Pass means the named automated checks passed in the runs above. Covered by means the named files contain tests citing that case; the total counts are in `02-full-suite.log`.

| Case | Subject | Checks | Result |
| --- | --- | --- | --- |
| 01 | Guest applies, eligibility lost during sign-in | `adoption-submission.integration.test.ts` | Pass (eligibility is rechecked at write time; the sign-in redirect itself is checked only by `05-probe-access.log` rows 4, 5, 17) |
| 02 | Duplicate application blocked | `adoption-submission.integration.test.ts` | Pass |
| 03 | Cross-user, cross-shelter reads and writes | `adoption-submission`, `adoption-review`, `access-probes` tests; `05-probe-access.log` rows 0-14 | Pass |
| 04 | Policy acknowledgement, information request | `adoption-submission`, `adoption-review` | Pass |
| 05 | Two Staff approve at once | `adoption-review.integration.test.ts`, 50 rounds in `04` | Pass |
| 06 | Withdraw waiting versus holder with Confirmed appointment | `adoption-review`, `adoption-submission`, `pa4-chain` (consistency test) | Pass |
| 07 | Not Ready while On Hold | `adoption-review.integration.test.ts` | Pass |
| 08 | Proposal rights, one Confirmed | `appointment-scheduling.integration.test.ts` | Pass |
| 09 | Counter-propose and reschedule | `appointment-scheduling.integration.test.ts` | Pass |
| 10 | Cancel and no-show | `appointment-scheduling`, `appointment-outcomes` | Pass |
| 11 | Visit outcomes and conclusions | `appointment-outcomes`, `adoption-outcomes`; 50 rounds in `04` | Pass |
| 12 | Handover rules, repeat | `adoption-outcomes`, `appointment-outcomes`, `pa4-chain` | Pass |
| 13 | Intake receipt and withdraw | `intake-handover.integration.test.ts`, 50 rounds in `04` | Pass |
| 14 | Failure injection | `adoption-review` (rollback), `appointment-scheduling`, `intake-handover` | Pass |
| 15 | Notifications and revoked access | `access-probes`, `appointment-probes`, `identity`, `pg-notifications`; `05-probe-access.log` rows 18-19, 32-33 | Pass |

## Cross-checks

| Task | Check | Evidence | Result |
| --- | --- | --- | --- |
| 4.1 | Ownership and shelter scope across both groups | `05-probe-access.log` (34 checks incl. appointment and intake pages), `appointment-probes`, `access-probes` | Pass |
| 4.2 | Holder withdrawn: appointment cancelled, next applicant back to Under Review, pet Available, no holder left | `src/integration/pa4-chain.integration.test.ts` (consistency test). Reject and Not Ready paths: `adoption-review` | Pass |
| 4.3 | Handover: not from schedule alone, repeat safe, premature blocked | `appointment-outcomes`, `adoption-outcomes`, `pa4-chain` (request is not Completed after a Confirmed handover appointment, only after Staff confirms) | Pass |
| 4.4 | Discover regression (list and direct lookup across hold, release, adoption) | `pa4-chain` (4 tests), `public-pets.integration.test.ts`, `api.integration.test.ts` | Pass at use-case level; HTTP at `05-probe-access.log` rows 15-16 |

## Chain smoke (task 2.1)

`pa4-chain.integration.test.ts` runs: User applies, Staff starts review, approves for visit, proposes a visit, User confirms, Staff records Suitable, Staff proposes a handover, User confirms, Staff confirms handover. After each step it checks status and whether the pet appears in the public list and at its direct lookup. No defect was found in the combined build, so task 2.2 had nothing to fix.

## Failures recorded

| When | What failed | Cause | Outcome |
| --- | --- | --- | --- |
| 2026-12-04 15:03 | Soak run: "pages at 20 and returns the same order twice" | My `SOAK_ROUNDS` change also raised a data-setup loop (23 fixture rows) | Test-helper mistake, not a product defect. Fixed, re-run passed (kept in `04`) |
| 2026-12-04 | `pnpm typecheck` once failed on an unused import in the new test | Mistake in my new test file | Fixed, re-run passed |

## Changes made while verifying

- `apps/web/src/integration/pa4-chain.integration.test.ts` (new): chain, Discover regression, consistency.
- `apps/web/src/test-support/fixtures.ts`: `rounds()` helper; the concurrency tests now read `SOAK_ROUNDS` (default behaviour unchanged).

## Known gaps

- No browser click-through: the browser could not hold a session without typing credentials, so UI behaviour is covered by component tests, use-case tests and HTTP probes only. Screenshots and the demo video must be made by a team member.
- Case 01's sign-in return flow and case 15's notification-link click are checked at redirect level, not by following the link in a browser.
- Real-time clock behaviour is tested with an injected clock.
- Intake requests are simulated seed data (labelled in the UI).
- Design choice awaiting PM confirmation: Staff can confirm intake receipt without a Confirmed Intake Handover appointment.
- Deployment (EC2, Cloudflare) is not exercised; this run is local only.
