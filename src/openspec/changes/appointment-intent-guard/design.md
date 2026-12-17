# Design: explicit intent for a different time

## Context

`proposeNewTime` reads the appointment under the lock and sets `action = status === "Confirmed" ? "reschedule" : "counter"`. Both actions already exist in the domain with their own allowed states and reasons; the problem is only that the caller's intent is not part of the request.

## Goals / Non-Goals

**Goals:** the server acts only on what the party chose and saw; a changed appointment is a conflict, not a different action.

**Non-Goals:** new appointment statuses, changing who can counter or reschedule, optimistic locking for every other appointment action (confirm, decline and cancel already check state under the lock).

## Decisions

1. **Send intent and the state seen.** `NewTimeForm` renders two clearly labelled variants and posts `intent` (`counter` or `reschedule`) and `expectedStatus` (the status it displayed). Alternative: a version number or `updated_at`. Status is enough for this defect, because both intents depend only on the status; `updated_at` can be added without changing the contract if a later case needs it.
2. **Server maps intent to the required status.** `proposeNewTime(deps, actor, id, input, intent, expectedStatus)` locks, runs the existing `refuse(ctx, action)` and eligibility checks for the action named by the intent, and returns `conflict("appointment_changed")` when the stored status is not the status required by the intent or is not the expected status. No fallback to the other action.
3. **Conflict before writes.** The comparison happens before `move`, `insertProposal` and `publish`, so a refusal leaves no event, appointment or notice.
4. **Warn before cancelling.** The reschedule variant states that the current time is cancelled at once and the other party is notified; counter keeps its current wording.
5. **Same code path for adoption and intake.** Scope and eligibility already come from the request context; the new guard sits in the shared use case, so one test table covers both.

## Risks / Trade-offs

- [Old forms without intent] → treated as a conflict and reloaded once.
- [Two valid actions at once] → the row lock serialises them; the loser reads the new status and gets the conflict.

## Migration Plan

None.
