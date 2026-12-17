# Describe the adoption question, reply and rejection notifications

## Why

PAW-94, found by checking the merged notification work (PR #40) with real adoption events. `describeNotification` returns null for three pairs, so `NotificationList` shows only the summary and link, with no status, actor or next step:

- `information_requested` for the applicant, produced in `review.ts`.
- `information_provided` for the shelter, produced in `supply-information.ts`.
- `application_rejected` for the applicant, whose type is built from a map in `ending.ts` (`application_${...}`).

The exhaustiveness test did not catch this: it scans the source with a pattern for `application_`, `appointment_` and `intake_` prefixes. Two adoption types have no prefix, one is assembled at run time, and the scan also reads the description table itself. The notifications are stored correctly; only the description is missing. Reviewers also asked that no extra notification be added to cover the gap.

## What Changes

- Add the three descriptions: the applicant must answer on the application; the shelter must read the answer and continue the review; a rejected applicant has nothing to do and is pointed to the reason on the application. Links go to the correct page for each role.
- Replace the source scan with a test that runs the real adoption, appointment and intake flows, lists the stored `(type, recipient kind)` pairs and requires a description for each. It renders the list from those real rows and checks title, actor, next step, link and recipient. Keep a smaller guard against orphan descriptions.
- Test the whole sequence question, answer, rejection for both roles, including privacy and the absence of duplicate notices.
- No new notification, no producer change, no migration.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `in-app-notifications`: "Every produced notification type is described" now names the adoption question, reply and rejection events and requires the produced set to come from real flows.

## Impact

`modules/identity/application/notification-description.ts`, `integration/notification-description.test.ts` (rewritten around real events), `app/_components/notification-list.test.tsx`, and an integration test using the adoption, appointment and intake composition roots. Closes PAW-94.
