# Design: atomic intake receipt

## Context

`createTransactionRunner` commits when the work function returns, and rolls back only when it throws. `confirmReceived` returns `Failure` values for refusals. Because the status update and the history entry come before `completeIntakeHandover`, a refusal from that call is committed together with the earlier writes. The adoption context already uses an internal error thrown in the transaction and mapped outside it (`StaleStateError`); intake does not.

## Goals / Non-Goals

**Goals:** a refused or failed receipt leaves no trace; inconsistent linked appointments are refused before any write; direct receipt keeps working.

**Non-Goals:** repairing bad data, changing how appointments are proposed, new statuses.

## Decisions

1. **Throw to roll back.** Inside the transaction, any refusal after the first write throws `ReceiptRefused(failure)`. The use case catches it outside `deps.run` and returns the failure. Alternative: reorder the writes so the appointment step runs first. Rejected as the only fix because the pet creation and notification can still fail later; the rollback covers all of them.
2. **Check before writing.** A read-only method on the appointment contract (`intakeScopeConsistent`) checks the open appointments linked to the request. The use case refuses with `not_found` (the neutral result for scope problems) when one is not an Intake Handover of this shelter. Closed appointments are history and are not checked. Alternative: rely on the rollback alone. Rejected because the check gives a clear refusal without opening a write path.
3. **Do not skip failures.** In `completeIntakeHandover`, `if (!ok) continue` becomes a stale-state failure; the whole open set is checked against the actor's shelter, not only the first row.
4. **Read-only consistency query.** A SQL query (appointments whose shelter or owner differs from the request, Received requests without a pet) is documented and run on the local database; it only reads.

## Risks / Trade-offs

- [Neutral refusal hides the cause] → users see the same message as for any ineligible request; the consistency query (decision 4) lets the team find the bad rows. No logging was added because the application layer has no logger.
- [Contract growth between contexts] → one read method, added to the existing appointment contract and covered by the boundary test.

## Migration Plan

None. Existing inconsistent rows are only reported.
