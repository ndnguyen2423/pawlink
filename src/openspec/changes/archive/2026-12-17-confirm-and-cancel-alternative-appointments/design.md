# Design for D9-A and the existing eligibility checks

## Context

A request may have multiple proposed times. A choice is scoped by request identity (including adoption or intake) and appointment type. A shared pet, user, shelter or calendar time never defines the group. This applies independently to Adoption Visit, Adoption Handover and Intake Handover. The existing unique constraint on active confirmations remains a final safeguard.

## Goals / Non-Goals

Keep the chosen time unambiguous, retain all prior offers and prevent actions on obsolete visits. No new appointment status, bulk conversion of old records, scheduling capacity policy, or changes to acceptance of physical handovers are needed.

## Decisions

1. **Use current facts.** In the application use cases, recheck identity and scope, recipient rights, the locked request, the appointment status and its eligibility for the current stage. Use the UC14 domain rule already used by creation. For UC16 distinguish replacing the chosen appointment from a conflict with a different confirmed appointment. Refuse stale actions before writes. Keep decline and manual cancellation available according to their existing policies. The UI should reflect what the server will permit.
2. **Serialize changes for one request.** Follow the parent change's lock order (pet where applicable, request, then appointments). Serialize creation, confirmation and replacement against the same request. Re-read the chosen record and matching pending siblings under that protection. A competing confirmation must recheck after waiting. Never cancel the winning appointment, completed history, another type or a different request.
3. **Commit one business event.** Confirm the chosen record and transition the remaining matching pending records to Cancelled. Record each status change, actor or system cause, time, exact reason `Another appointment confirmed` and a trace to the winning confirmation. The original proposals and their replacement links remain intact. Use the existing transaction boundary for audit records and both inbox entries. If a step fails, roll back every write.
4. **Keep the inbox useful.** For a choice with automatic cancellations, publish one summary per recipient, keyed by the winning confirmation and recipient. The ordinary proposer notification is included in this pair. Do not additionally emit one alert per cancelled time. Keep ordinary notification behavior when no alternatives exist. Recheck access when opening the result.
5. **Preserve finality.** Cancellation, rescheduling, no-show or a declined replacement cannot revive a discarded time. A new proposal must meet UC14. The existing request-ending lifecycle continues to handle any outstanding appointments, including legacy data.

## Risks / Trade-offs

- A previously offered time may be wanted again. Requiring a fresh proposal ensures that both parties still agree.
- An end-to-end test that first confirms A now cancels B. It can pass simply because B is terminal. A separate legacy fixture must start with B still pending on an application already approved for handover. Check the rejection reason and absence of all side effects.
- A partially applied selection would leave inconsistent histories. Inject cancellation and notification failures in separate integration tests and compare all persisted records before and after rollback.

## Migration Plan

Review the parent scheduling spec on PR #35 and these deltas together. Test against existing pending data as well as newly created proposals. No historical cancellation or backfill is authorized. Sync only after implementation and checks, then archive this change independently.
