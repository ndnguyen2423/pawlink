# PAW-101 results (adoption answers bound to the current question)

Change: `adoption-reply-binding`. Run on 2026-12-17 (ICT, +07) on branch
`feature/PAW-101-adoption-reply-binding`, cut from `origin/dev` at `aa847c2`. The tested tree is that
commit plus the files listed below (uncommitted when the checks ran).

## Reproduction first

`01-reproduction-before-fix.log`: with only the new tests added and the code unchanged, 3 of 8 failed.
The 5 that passed already include the real waitlist round (A asked Q1, B selected, A waitlisted, B
withdrew, A back to Under Review, Staff ask Q2), which leaves two open questions for A, so the setup
reproduces the ticket.
- An answer naming the older open question was saved on the newer one (case 1).
- A stale tab answering Q1 after Q2 was asked was saved on Q2 (case 2).
- A missing, malformed, unknown or foreign question id was accepted.

## Results

| Check | Result | Log |
| --- | --- | --- |
| `vitest run` (web) | 55 files, 641 tests passed | `04-web-tests.log` |
| `SOAK_ROUNDS=50 vitest run src/modules/adoption src/integration` (not the whole suite) | 12 files, 177 tests passed | `05-soak-50-rounds.log` |
| `pnpm lint`, `typecheck`, `format:check`, `build` | all succeeded | `07-lint-typecheck-format-build.log` |
| `probe:access` on the production build (after `db:migrate` and `db:seed`) | 57 of 57 checks passed (3 new) | `06-probe-access.log` |

## What changed

- `modules/adoption/domain/information-request.ts`: `currentQuestion` (newest unanswered, ties by larger id) and `isSuperseded`, with a unit test. The page, the staff view and the server use this one rule.
- `supplyInformation(deps, actor, applicationId, answer, questionId)`: after the owner and status checks and the application lock, the posted id must equal the newest open question, otherwise `conflict("question_changed")` with nothing written. The repository's open-question query orders by `asked_at DESC, id DESC` (same as the helper) and the read model by `asked_at, id`.
- `answerInformationRequest` is conditional on question id, application id and unanswered, and returns whether one row changed; a zero count throws the existing stale-state error so the transaction rolls back.
- Owner page, `SupplyForm` and the Server Action carry the question id; the owner sees a Vietnamese reload message for `question_changed`. Older unanswered questions are labelled "no longer current" for the applicant and for Staff. No migration.
- Tests: 8 new integration tests in `adoption-submission.integration.test.ts` (describe "answers bound to the current question (PAW-101)") and 4 unit tests; existing tests pass the question id; 3 new probe checks.

## Mutation checks

- Removing the id comparison makes 3 tests fail (older question, stale tab, bad ids).
- Making the server pick the oldest question makes 2 tests fail (waitlist round, older question).
- Ignoring a zero-row answer update changes no test result. That branch cannot be reached from a test because the application lock and the locked question row prevent a close between the read and the write, so it is a defensive guard and is not claimed as tested.

## Not done by the assistant

- Review by Nguyên (task 1.1), opening the PR (task 4.2), and a manual browser walk-through of the two cases. The probe checks the rendered pages, not a click-through.
- Matching, Staff asking rules and the waitlist rules are unchanged.
