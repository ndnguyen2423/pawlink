# Roll back an intake receipt when the appointment step refuses

## Why

PAW-103 (review of PR #38, reproduced on a temporary schema against `dev` at `0027a2b`). `confirmReceived` writes the request status and the history entry first and completes the linked appointments afterwards. When that second step refuses, for example because the Confirmed Intake Handover is linked to another shelter, it returns a business failure instead of throwing, and the transaction runner commits. The request is then Received with a receiver and time, with a `received` event, but no pet record; a retry fails with `receipt_without_pet`. The rule that a request becomes Received only together with its pet record (UC23, BR06) is broken. No normal flow creates such a linked appointment, but the data is possible after a manual or earlier error, and the use case must not depend on that.

## What Changes

- The receipt becomes all-or-nothing. If the appointment step, the pet creation or the notification refuses or fails, everything the operation wrote is rolled back: an internal error is thrown inside the transaction, caught outside it and mapped to the business result.
- Before writing, the use case checks, through the appointment contract and without changing anything, that every appointment linked to the request is an Intake Handover of this request and this shelter. If not, the receipt is refused.
- The appointment lifecycle stops skipping a failed update; a failed update ends the operation.
- Direct receipt without an appointment (UC23) stays valid. Repeated and concurrent confirmation still give one pet record.
- A read-only query lists existing inconsistent rows. Nothing is repaired automatically and no pet is created to compensate.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `intake-handover`: "Confirming that the animal was received" now requires the receipt, history, appointment change, pet record and notification to succeed or fail together.

## Impact

`modules/intake/application/use-cases.ts` (`confirmReceived`), the appointment contract and `modules/appointment/application/lifecycle.ts` (`completeIntakeHandover`, a read-only scope check), tests in `intake-handover.integration.test.ts`, and a read-only SQL check for evidence. Closes PAW-103. No migration, route or dependency change.
