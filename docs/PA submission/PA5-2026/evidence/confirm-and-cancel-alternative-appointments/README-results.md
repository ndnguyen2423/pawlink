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
