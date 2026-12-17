# adoption-notification-next-steps (PAW-94): results

Run on 2026-12-17 (ICT, UTC+07:00) on a local PostgreSQL with the throwaway test schemas, from branch `feature/PAW-94-adoption-notification-next-steps` cut from `origin/dev` at `ef64982`. The tested commit is the one that adds these files. PAW-101 (PR #47) is not in `dev` yet, so the branch first merged the #47 branch (head `7f7de46`) and the flow test passes the question id. PR #47 was later merged into `dev`, and `dev` `0891410` was merged into this branch.

## What the review found

Jira comment on PAW-94 (Nguyên): the center showed the right path for three adoption pairs but no "next step": `information_requested` for the applicant, `information_provided` for the shelter, `application_rejected` for the applicant. It is a description gap, not a missing notice. The review asked for descriptions for the three pairs, a test that renders the list from events emitted by the real adoption flow (heading, actor, guidance, link and recipient together), no widening of the source regex, and no new notification.

## What changed

- `modules/identity/application/notification-description.ts`: three entries (`information_requested` user, you; `information_provided` shelter, you; `application_rejected` user, none, points to the reason on the application). Type names are unchanged, no migration, no new notification.
- `integration/notification-flows.integration.test.tsx` (new): runs the real adoption flows (submit, review, question, answer, reject, select, waitlist, withdraw, release, close, handover approval, completion), the appointment flows (propose, decline, new time, confirm, cancel, reschedule, no-show) and the intake flows (submit to receipt, decline, close, withdraw). After each flow it reads the stored `(type, recipient kind)` pairs and renders `NotificationList` from the real rows for each role, asserting status, actor label, "Bước tiếp theo", next step and the link for that role. It checks that another User, another shelter and Staff whose access ended see nothing, and that no extra notice was stored. A coverage test then requires every stored pair to have a description and every described type to have been stored by some flow.
- `integration/notification-description.test.ts`: the source-scan part is removed; the table checks stay and cover the new pairs.

## Results

Run on `dev` `0891410` merged into this branch (so PR #47 is included) after the review of PR #50.

| Check | Result | Log |
| --- | --- | --- |
| New flow test on the unchanged table (first run, before the follow-up) | failed: `application_rejected/user has no description` (the first missing pair; the test stops there) | `01-reproduction-before-fix.log` |
| `vitest run` (web) | 58 files, 689 tests passed | `04-web-tests.log` |
| `SOAK_ROUNDS=50 vitest run src/integration src/modules/adoption src/modules/appointment` (not the whole suite) | 20 files, 307 tests passed | `05-soak-50-rounds.log` |
| `probe:access` on the production build (after `db:migrate` and `db:seed`) | 64 of 64 checks passed | `06-probe-access.log` |
| `pnpm lint`, `typecheck`, `format:check`, `build` | all succeeded | `07-lint-typecheck-format-build.log` |

## Mutation checks

- Removing the `application_closed` user description makes the flow test fail with the missing pair named.
- Removing "Đang xem xét" from the shelter's `information_provided` description makes the flow test and the coverage test fail.
- Adding a description for a type no flow stores (`application_ghost`) makes the coverage test fail and name it.

## Review follow-up (PR #50, `8779feb`)

The flow test passes the open question id to `supplyInformation`. Each flow is a function and the coverage test runs all of them itself, so `-t coverage` alone and the whole file give the same result. The shelter's `information_provided` description now says the application returned to "Đang xem xét", and the test checks that against the status read from the database and the page's own label. Tasks 1.1, 4.2 and 4.3 are ticked (10 of 10); the earlier "7 of 7" was wrong.

## Not done

- Review by Nguyên of the plan before code (task 1.1 was ticked at the author's instruction and not performed).
- The reproduction log shows only the first missing pair; the other two come from the review.
- No browser click-through of the center; the check renders the real list to HTML.
