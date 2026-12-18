# Bind adoption answers to the question the applicant sees

## Why

PAW-101 (UC10, UC11, UC20), found while re-checking PAW-62 on `dev` at `0027a2b` and reproduced on a temporary PostgreSQL database in two cases:

1. A and B apply for the same pet. Staff ask A question Q1 and then select B, so A is Waitlisted. B withdraws and A returns to Under Review. Staff ask Q2. A now has two unanswered questions. The page of A picks the first unanswered question in ascending order (Q1), while the server saves the answer on the newest unanswered question (Q2). What the applicant reads and what is answered are different questions.
2. The owner opens Q1 in two tabs, answers A1 in one, and Staff ask Q2. Sending A1 again from the old tab is accepted: the server saves A1 on Q2 and returns the application to Under Review.

This is the adoption counterpart of the intake defect in `intake-question-integrity` (PAW-92) and must not be mixed with it.

## What Changes

- One rule defines the current question: the newest question asked, if it is unanswered, ordered deterministically by `asked_at` and id. The page and the server both use it. An older unanswered question stays in the history and is shown as no longer current, also after the newer question is answered. Nothing ever writes an answer onto it.
- The answer form and the Server Action carry the id of the question shown. After locking the application and checking owner and status, the server compares the id with the current question. A mismatch is a conflict with a reload message and writes nothing.
- The answer is saved with a conditional update on question id, application id and unanswered state; the status moves only when exactly one row changed, otherwise the transaction ends without further writes.
- Tests cover both reproduced cases, a concurrent send, another account and an application that is Waitlisted.
- No schema change: "no longer current" is derived from the existence of a newer question.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `adoption-submission`: "Supplying requested information" now ties the answer to the current question and defines which question is current.

## Impact

`modules/adoption/infrastructure/pg-application-repository.ts` (`openInformationRequest`, `answerInformationRequest`), `modules/adoption/application/supply-information.ts`, a small domain helper that picks the current question, the answer form and Server Action on `/me/requests/[id]`, the page and copy for the reload message, and adoption integration tests. Closes PAW-101. No migration.
