# Design: current question for adoption answers

## Context

`adoption_information_requests` allows several unanswered rows for one application when a question was left open across a waitlist round. The repository's `openInformationRequest` returns the newest unanswered row (`ORDER BY asked_at DESC LIMIT 1`). The page of the applicant uses `find((q) => q.answeredAt === null)` on a list sorted ascending, which returns the oldest. `answerInformationRequest` updates by id with no check on the application or on whether the row is still open.

## Goals / Non-Goals

**Goals:** one definition of the current question for reading and writing; an answer is accepted only for the question shown; full history kept.

**Non-Goals:** closing old questions automatically (it would change history), changing how Staff ask, changing the waitlist rules.

## Decisions

1. **The newest question asked is current, if it is unanswered.** A pure helper `currentQuestion(requests)` takes the last question of the list, which the read model returns in `asked_at, id` order; the repository query uses the same order (newest row first, then it must be unanswered) and the page calls the helper. Timestamps are not compared in JavaScript, because a `Date` cannot hold the database's microseconds. An older unanswered question is superseded as soon as a newer question exists, also after the newer one is answered, so it never becomes current again and stays in the history with its label. Alternative: answer the oldest. Rejected because Staff's latest question is what they are waiting for. (Revised after the review of PR #47: the first version used the newest *unanswered* question, which returned to Q1 once Q2 was answered.)
2. **Derive "no longer current".** An unanswered question with a newer question on the same application is shown as superseded. Alternative: a `superseded_at` column. Rejected to avoid a migration that would collide with the policy change (PR #42) and a backfill.
3. **The form names the question.** The hidden `questionId` goes through the Server Action to `supplyInformation`, which compares it after `lockById` and the owner and status checks and returns `conflict("question_changed")` on a mismatch or a missing id.
4. **Conditional write, then status.** `answerInformationRequest` becomes `UPDATE ... WHERE id = $1 AND application_id = $2 AND answered_at IS NULL` and returns the row count; zero throws the existing stale-state error so the transaction rolls back and the caller maps it to a conflict. The status update runs only after one row changed.
5. **No new notifications.** The shelter notice keeps its key from the answered question id, so one answer gives one notice.

## Risks / Trade-offs

- [Forms open at deployment have no id] → they get the reload conflict once.
- [A superseded question stays unanswered forever] → it is history; the page labels it clearly and Staff see the same label.

## Migration Plan

None.
