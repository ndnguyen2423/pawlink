# PAW-92 and PAW-93 results (intake answers bound to a question, one notice per question)

Change: `intake-question-integrity`. Run on 2026-12-17 (ICT, +07) on branch
`feature/PAW-92-intake-question-integrity`, cut from `origin/dev` at `aa847c2`. The tested tree is that
commit plus `0e21f58` (a commit of part of this work made while the change was in progress) and the
files listed below (uncommitted when the final checks ran).

## Reproduction first (task 2.4, part of 3.2)

`01-reproduction-before-fix.log`: with only the new tests added and the code unchanged, 4 of 9 failed.
- A stale answer to Q1 was saved on the newer Q2 and the request left Needs Information (PAW-92).
- A missing, malformed, unknown or foreign question id was accepted (PAW-92).
- A stale answer racing a new question landed on the new one (PAW-92).
- Two question rounds produced one owner notice instead of two (PAW-93).

## Results

| Check | Result | Log |
| --- | --- | --- |
| `vitest run` (web) | 54 files, 638 tests passed (629 before plus 9 new) | `04-web-tests.log` |
| `SOAK_ROUNDS=50 vitest run src/modules/intake src/integration` (not the whole suite) | 6 files, 89 tests passed | `05-soak-50-rounds.log` |
| `pnpm lint`, `typecheck`, `format:check`, `build` | all succeeded | `07-lint-typecheck-format-build.log` |
| `probe:access` on the production build (after `db:migrate` and `db:seed`) | 56 of 56 checks passed (2 new) | `06-probe-access.log` |

## What changed

- `supplyIntake(deps, actor, intakeId, answer, questionId)`: after the owner check and the request lock it compares the posted id with the open question and returns `conflict("question_changed")` on any mismatch, including a missing or malformed id. The answer UPDATE is conditional on question id, request id and unanswered. A failed status update after the answer was written throws an internal error and rolls back.
- `decideIntake`: `addQuestion` returns the new id and the "information requested" notice key uses it, so each question gives one notice. Other decisions keep their status-based keys.
- Owner page, `SupplyForm` and `supplyIntakeAction`: the open question id travels as a hidden field; the owner sees a Vietnamese reload message for `question_changed`.
- Tests: 9 new in `intake-lifecycle.integration.test.ts` (describe "answers bound to a question (PAW-92) and one notice per question (PAW-93)"); existing tests pass the question id; 2 new probe checks.

## Mutation checks

- Removing the id comparison makes 3 tests fail (stale tab, bad ids, racing stale answer).
- Restoring the old notice key makes the two-notice test fail.
- A third mutation (dropping the request id from the UPDATE) broke the SQL parameter list, so it proved nothing about that clause and is not claimed.

## Not done by the assistant

- Review by Nguyên (task 1.1), opening the PR (task 4.2), and a manual browser walk-through of the stale-tab case. The probe checks only that the form carries the open question id.
- Staff-side questions, attachments and adoption (PAW-101) are out of scope.
