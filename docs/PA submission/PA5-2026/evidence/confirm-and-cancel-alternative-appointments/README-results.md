# confirm-and-cancel-alternative-appointments (D9-A, BR15, AC17, AC18): evidence index

This file points to the evidence of the change; the earlier PA4 evidence is not rewritten.

## Where the evidence is

| What | Commit | Source |
| --- | --- | --- |
| First run of D9-A and AC18: 524 tests, soak 253 tests, probe 34 of 34, with the changes uncommitted at the time (base `8ee9663`); it ran before the fix for twenty alternative times | `8ee9663` plus uncommitted changes | `docs/PA submission/PA4-2026/evidence/d9a/` (its README states this scope) |
| Request to review the plan and two defects (AC18 and `pnpm lint`) | `8ee9663` | [Review on PR #35](https://github.com/ndnguyen2423/pawlink/pull/35#pullrequestreview-6355882477), 2026-12-15 |
| Retest after the fixes: 531 of 531 tests and 10 of 10 extra cases; twenty times give one Confirmed, nineteen Cancelled, one notice per party and no duplicate on retry | `dae6140` | [Comment on PR #35](https://github.com/ndnguyen2423/pawlink/pull/35#issuecomment-7743784893) |
| Approval, containing the two implementation commits `063e150` and `690460b` | `a9e8b5f` | [Review on PR #35](https://github.com/ndnguyen2423/pawlink/pull/35#pullrequestreview-6358143740), 2026-12-15 |

## What this change set (2026-12-17) did and ran

- Rebased the delta of "Proposing a different time" onto the current main requirement so the explicit-intent rules of PAW-102 are kept; synced `appointment-scheduling` (two requirements modified, one added) and `in-app-notifications` (one requirement added); archived the change.
- After the review of the pull request: the notification requirement and its archived delta now state the exception already implemented in `apps/web/src/modules/appointment/application/messages.ts` (list the discarded times when they fit 500 characters; otherwise keep the chosen time, the number cancelled and a pointer to the history) and have a scenario for choosing one of twenty times. The test is `appointment-alternatives.integration.test.ts` (20 times: 1 Confirmed, 19 Cancelled, one notice per party, a retry adds none). No code changed.
- Task 1.2 is left open (see `tasks.md` of the archived change): no record shows that the whole team approved the plan before implementation.

Results observed on this branch: `openspec validate --all --strict --no-interactive` 18 of 18; `vitest run src/modules/appointment src/integration` 141 tests passed. Not run: the full suite, soak, probe and build (documentation only), a browser click-through.

## Deviations found on older data (review of 2026-12-18, not fixed here)

Source: [Nguyên's review of PR #51 on `65e04d1`](https://github.com/ndnguyen2423/pawlink/pull/51#pullrequestreview-6396346255) (18 December 2026, UTC+7), reproduced by the reviewer on a temporary PostgreSQL with fake data against `dev` `ecc8acd`. The historical figures above are unchanged. These two deviations are recorded as the reviewer reported them; this branch did not reproduce them and changes no code.

| # | Deviation | Expected rule | Real status |
| --- | --- | --- | --- |
| 1 | A pending appointment proposed by Staff is left on an adoption request that is Withdrawn, Rejected or Closed, or on an intake request that is Withdrawn or Declined. Confirm is refused correctly, but independent decline and cancel both return ok, each writing one event and one notification (`scheduling.ts`, decline and cancel). | UC15, UC17 and the approved flow A3: an ended request must be checked under the lock before writing. A valid decline or cancel on a still active request stays allowed even if the Visit is no longer eligible (AC18). | Open. No code fix or pull request yet; the reviewer asked for it on a separate branch. |
| 2 | Data with A Confirmed and B Pending Confirmation for the same request and type: confirming B is refused correctly, but counter B succeeds, B becomes Declined, a pending C is created, with two events and one notification. Reproduced for an adoption visit and an intake handover (`scheduling.ts`, counter). | UC16 A3 and design decision 1: a counter must check `hasConfirmed` under the lock before writing, and the action list in `queries.ts` must match both server checks. | Open. No code fix or pull request yet. The scenario "Counter while another time is already Confirmed" now states the rule in the delta and in the main spec. |

Reviewer's observations on `dev` `ecc8acd` (not run again here): the appointment and integration suite passed 153 of 153 on a normal run; a 50-round run with the default timeout had timeouts, deadlocks and duplicate data, and the same run with a 60 second timeout passed 153 of 153; an independent set of 28 cases passed 16, with 10 wrong on ended requests and 2 wrong on the counter. The normal withdrawal flow cancelled its appointments correctly. Deployed data was not checked.

## About task 1.2

The reviewer found evidence in PAW-55 (review and integration check of #35) and PAW-50 (deployment diagram), but not that the D9-A implementation was assigned, or that the plan was reviewed, before the code. 1.2 therefore stays open.

