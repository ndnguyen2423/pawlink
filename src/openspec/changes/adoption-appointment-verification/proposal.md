# Re-verify adoption holds, appointment choices and handover for PA5

## Why

PA4 delivered adoption (F5) and appointments (F7), and PAW-55 integrated the PA4 fixes into `dev` at `c154363`: stale-stage actions are refused (AC18) and confirming one time cancels the pending alternatives of the same request and type (D9-A, AC17). PAW-62 asks for one independent, repeatable run of the whole flow on that baseline, with tests and fixes for anything that fails, so the demo and the PA5 test report rest on checked behaviour. The approved behaviour is already specified in the main specs `adoption-submission`, `adoption-review`, `adoption-outcomes`, `appointment-scheduling` and `appointment-outcomes`.

## What Changes

- Re-run, on the latest `dev`, the flow of two Users applying for one pet, with one hold and one waitlist; a policy version change while the form is open; choosing and rescheduling a time; a "needs further review" visit outcome followed by the conclusion (UC22-A2); and the physical handover.
- Add integration tests for every scenario below that has no direct test today, and fix any defect found. A defect that needs a rule change is not fixed here: it is recorded and raised for review first.
- Record the real results (commands, date, commit, counts, failures) as evidence for the PA5 test report (PAW-78, PAW-79, PAW-83).
- No new requirement and no change to an approved rule. The change therefore declares `skip_specs: true`.

Scenarios to verify (each a test or a recorded manual run):

| Area | Scenario |
| --- | --- |
| Hold | Two Users apply for the same Available pet; exactly one is selected, the other is Waitlisted; two Staff approving at once leave one holder (repeated rounds) |
| Policy | The shelter publishes a new policy while a User has the old form open; submission is refused as changed, the form shows the new text, and an application saved earlier keeps its own snapshot |
| Appointment | Choosing time A cancels the other pending times of the same request and type and leaves other types and requests alone (AC17); one combined notice per party |
| Stale stage | A pending visit left after approval for handover cannot be confirmed or countered (AC18); cancel and decline remain |
| Reschedule | Rescheduling a Confirmed time cancels it at once and creates a linked pending time; cancelling or no-show never changes the request |
| Further review | A visit outcome of further review keeps the request Approved for Visit, blocks a handover proposal, and is resolved by a conclusion citing that visit (UC22-A2) |
| Handover | The request is Completed and the pet Adopted only after Staff confirms the real handover; repeated and concurrent confirmation have one effect |

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

Tests under `apps/web/src/modules/adoption`, `appointment` and `integration`, evidence under `docs/PA submission/PA5-2026/evidence/`, and small fixes if a defect is found. No migration, route or dependency change is planned.
