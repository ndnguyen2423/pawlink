# D9-A evidence (change `confirm-and-cancel-alternative-appointments`)

Run on 2026-12-15 (ICT, UTC+07) on branch `feature/PAW-50-implement-integration-tests` at base commit `8ee9663` plus the uncommitted D9-A and AC18 changes (no commit hash exists yet; replace this line with the commit after committing).

| Check | Result | File |
| --- | --- | --- |
| `pnpm --filter web test` | 42 files, 524 tests passed (503 before D9-A) | `full-suite.log` |
| Soak, `SOAK_ROUNDS=50`, appointment, adoption and intake tests | 14 files, 253 tests passed | `soak-50-rounds.log` |
| `pnpm --filter web probe:access` (production build, migration 0006 applied) | 34 of 34 checks passed | `probe-access.log` |
| `pnpm lint`, `eslint --max-warnings 0`, `pnpm typecheck`, `pnpm format:check`, `pnpm build` | all passed | (console, not saved) |

Mutation check: with the cancellation of alternatives disabled, 13 of the 21 tests in `appointment-alternatives.integration.test.ts` fail; with the AC18 server check reverted, the two AC18 server tests fail.

Not verified: no browser walk-through of the confirmation and the combined notice; the PM-approved wording of the combined notice (Vietnamese text written by me) needs review.
