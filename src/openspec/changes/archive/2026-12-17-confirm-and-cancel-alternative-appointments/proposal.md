# Confirm one appointment and cancel its alternatives

## Why

A person can receive several proposed times for a single visit. Under the [PA4 design](https://github.com/ndnguyen2423/pawlink/blob/8ee9663e7c1ce3dc9cb5791293b66a875b3f70e5/src/openspec/changes/archive/2026-12-04-visit-handover-appointments/design.md#L74), the unchosen times could remain pending. A person returning to the list could mistake those times for live choices. On 15 December 2026 the PM chose [D9-A](../../../../../docs/requirements/current/PawLink-Project-Specification.md#appointment-alternatives) to remove that ambiguity. [PAW-56](https://hanggio2105.atlassian.net/browse/PAW-56) documents the decision. Team review of these artifacts is pending.

## What Changes

- **New rule, BR15 and AC17.** Keep multiple proposals until the recipient chooses a time. In the confirmation transaction cancel the other pending times on the same request of the same type. Retain their histories and notify the two parties once each about the combined result. No automatic restoration.
- **Existing eligibility, AC18.** Enforce the current request stage for confirmation, counterproposal and rescheduling. A pending visit left by an older version must be refused after approval for handover. The review of [PR #35](https://github.com/ndnguyen2423/pawlink/pull/35) reproduced invalid confirmation and counterproposal before D9-A existed.
- The undeclared `SOAK_ROUNDS` lint warning in PR #35 is a separate tooling defect. It has no effect on the business decision.

## Capabilities

### Modified Capabilities

- `appointment-scheduling` applies D9-A to UC15, rechecks UC14 eligibility at write time in UC15 and UC16, and preserves history through UC16 and UC17.
- `in-app-notifications` groups the confirmation and its automatic cancellations for UC27.

## Impact

The appointment context owns the transition. Adoption and intake supply current request facts and retain their status. The private inbox receives a summary for the owner and one for the shelter. No additional permissions, external calendar, data cleanup job, change to physical handover rules, or change to the PA1–PA4 submissions is requested.

This is a follow-up to `visit-handover-appointments`. On dev at `2f8177f` the parent is still active. The reviewed PR head `8ee9663` already contains its main spec. Apply this delta against that scheduling spec after team review. Preserve the original archive as the PA4 record.
