# Bind intake answers to the displayed question and notify once per question

## Why

Review of PR #38 found two defects in the intake question flow, both reproduced on a temporary PostgreSQL database against `dev` at `0027a2b` (PAW-92, PAW-93):

- An answer sent from a stale tab is saved on the wrong question. The owner opens Q1 in two tabs and answers A1 in the first. Staff then ask Q2. Sending A1 again from the old tab succeeds: `supplyIntake` writes A1 onto Q2 and returns the request to Under Review, so Staff think Q2 was answered when the owner never saw it.
- The owner is told about only the first question. The notification key for "information requested" is built from the request, the event and the status Under Review, so Q1 and Q2 on the same request share one key and the second notification is dropped as a duplicate.

## What Changes

- The answer form and the Server Action carry the id of the question the owner is looking at. After the owner check and the row lock, the server compares it with the open question. If they differ, nothing is written, a conflict is returned, and the page asks the owner to reload. The answer is saved only while that question is still unanswered, and the status moves only when exactly that row changed.
- The notification for a new question uses a key tied to the saved question, so each question notifies the owner once and a resend of the same event still creates one notice.
- Tests cover a valid answer, a stale tab, concurrent sends, another account, failure rollback and two question rounds.
- No change to who may ask, answer or see a request, and no migration.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `intake-review`: "Asking for and supplying information" now requires an answer to name the open question and a notification for each new question.

## Impact

`modules/intake/application/use-cases.ts` (`decideIntake`, `supplyIntake`), `modules/intake/application/ports.ts` and `infrastructure/pg-intake.ts` (`addQuestion` returns the id, `answerQuestion` is conditional on request and question), the answer form in `app/_components/intake-decisions.tsx`, the Server Action in `app/intake/actions.ts`, the owner's page, copy for the new conflict, and tests in `intake-lifecycle.integration.test.ts`. Closes PAW-92 and PAW-93. The same pattern in adoption is handled by `adoption-reply-binding`.
