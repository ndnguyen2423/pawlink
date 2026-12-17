# Design: intake answers bound to a question

## Context

`intake_information_requests` holds one open question per request (a unique partial index). `supplyIntake` reads the newest question under the request lock and writes the answer to it, so the server decides which question the answer belongs to, not the owner's screen. `decideIntake` publishes the "information requested" notice with the key `intake:<id>:information_requested:<status the request was in>`, which is the same for every question asked from Under Review.

## Goals / Non-Goals

**Goals:** an answer is accepted only for the question the owner saw; every question notifies the owner once; failures change nothing.

**Non-Goals:** attachments, editing a sent answer, a read state for notices, changes to adoption (separate change).

## Decisions

1. **The screen names the question.** The form posts `questionId` (hidden field) from the open question that the page rendered. Alternative: a request version number. Rejected because the question id already identifies exactly what the owner answers and needs no new column.
2. **Compare after the lock.** `supplyIntake` locks the request, checks owner and status, loads the open question, and refuses with `conflict("question_changed")` unless its id equals the posted one. A missing or malformed id is the same conflict, so an old form without the field cannot write.
3. **Conditional write.** `answerQuestion` updates `WHERE id = $1 AND intake_request_id = $2 AND answered_at IS NULL`, and the status moves only when that update changed one row; a zero count is `conflict("stale")` and the transaction ends without further writes.
4. **Key by the saved question.** `addQuestion` returns the new id; the notice key becomes `intake:<id>:information_requested:<questionId>`. Other decisions keep their status-based keys, which are unique per transition. Repeating the same ask is already refused because the request is no longer Under Review, so one question gives one notice.
5. **Reload message.** The Server Action maps `question_changed` to a notice on the owner's page ("the question changed, please read it again"); the page already shows the open question.

## Risks / Trade-offs

- [Old forms already open during deployment] → they carry no id, so they get the conflict and reload once; nothing is lost.
- [A notice key change affects rows already stored] → old keys stay as they are; only new questions use the new key.

## Migration Plan

None. No schema or data change.
