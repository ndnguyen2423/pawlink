# PAW-63 results (notifications with status, actor and next step)

Change: `role-notification-next-actions`. Run on 2026-12-16 (ICT) on branch
`feature/PAW-63-role-notification-next-actions`, cut from `feature/PAW-59-intake-requests`
(commit `b242275`), not from `dev`, because the mapping must cover the intake event types
that the PAW-59 change adds. The tested tree is that commit plus the files listed below
(uncommitted when run).

## Producers (task 1.2)

Every notification type the code produces, who receives it and where it is produced.

| Type | Recipient | Producer |
| --- | --- | --- |
| `application_submitted` | shelter | `adoption/application/submit.ts` |
| `application_review_started`, `application_selected`, `application_waitlisted`, `application_closed` | User | `adoption/application/review.ts` |
| `application_handover_approved`, `application_completed` | User | `adoption/application/outcomes.ts` |
| `application_withdrawn` (shelter), `application_released`, `application_closed` (User) | shelter / User | `adoption/application/ending.ts` |
| `appointment_proposed`, `_confirmed` (also the combined notice), `_declined`, `_cancelled`, `_replaced` | the party that did not act | `appointment/application/scheduling.ts` |
| `appointment_no_show` | the party that did not act | `appointment/application/outcomes.ts` |
| `intake_submitted`, `intake_information_provided`, `intake_withdrawn` | shelter | `intake/application/use-cases.ts` |
| `intake_review_started`, `intake_information_requested`, `intake_accepted`, `intake_declined`, `intake_closed`, `intake_received` | User | `intake/application/use-cases.ts` |

24 types in all. The exhaustiveness test reads the application code and fails when one has no description.

## Results

| Check | Result | Log |
| --- | --- | --- |
| `vitest run` (web) | 48 files, 592 tests passed (572 before plus 20 new) | `01-web-tests.log` |
| Same with `SOAK_ROUNDS=50` | 592 tests passed | `02-soak-50-rounds.log` |
| `pnpm lint`, `typecheck`, `format:check`, `build` | all succeeded | `03-lint-typecheck-format-build.log` |
| `probe:access` on the production build | 54 of 54 checks passed (10 new for the center) | `04-probe-access.log` |

## What was added

- `modules/identity/application/notification-description.ts`: `describeNotification(type, recipientKind)` returns status, actor (`you`, `other`, `none`) and next step in Vietnamese. Derived, nothing stored, no migration.
- `app/_components/notification-list.tsx` and the `/notifications` page: show status, an actor label, the summary, the next step and the link; a type without a description shows only summary and link.
- Tests: `integration/notification-description.test.ts` (7, exhaustiveness and unknown type), `app/_components/notification-list.test.tsx` (5, each recipient kind), `integration/notifications-no-surplus.integration.test.ts` (8: repeats and concurrent repeats, injected failures, stale visit, one of three times, boundaries).

## Sensitivity checks (not part of the logs)

Renaming one mapping entry made the exhaustiveness test fail on both the missing type and the orphan entry; the file was restored.

## Not done or not covered

- Task 4.1: no manual run as User and Staff and no screenshots (the browser could not carry a test session without typing credentials). The probe makes GET requests only.
- The page was not opened in a browser, so layout of the new status and tag lines is unchecked at 375px.
- Notification texts for the intake events assume the PAW-59 wording of the owner's page; they need review by the team.
- Opening the target of a link still relies on the existing target-page checks (covered by the earlier probes), not on new code.
