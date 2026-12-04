# adoption-outcomes Specification

## Purpose

Defines how visit and handover events change an adoption application and its pet: the visit outcomes, the approved post-visit conclusion, and the confirmation of the real handover (UC22, UC22-A2, BR07, BR08, AC08-AC11, AC14, NFR-04, NFR-09). Recording these on an appointment happens in `visit-handover-appointments`; this capability defines their adoption-side effects.

## Requirements

### Requirement: Visit outcome effects
When Staff of the application's shelter records the outcome of a Completed Adoption Visit of the current holder in Approved for Visit, the system SHALL apply, in one transaction with the appointment change: for Suitable, move the application to Approved for Handover with the pet still On Hold and competitors still Waitlisted; for Not suitable, require a reason, move the application to Rejected, cancel its remaining active appointments, and apply the release rules; for Further review needed, keep the application in Approved for Visit, the pet On Hold, and competitors Waitlisted. A No-show SHALL NOT change the application.

#### Scenario: Suitable
- **GIVEN** the holder is in Approved for Visit with a Completed visit
- **WHEN** Staff records Suitable
- **THEN** the application is Approved for Handover and the pet remains On Hold

#### Scenario: Not suitable
- **WHEN** Staff records Not suitable with a reason
- **THEN** the application is Rejected, active appointments are Cancelled, and the pet is Available with the waitlist back in Under Review when the pet is still eligible

#### Scenario: Further review needed
- **WHEN** Staff records Further review needed
- **THEN** the application stays Approved for Visit and handover cannot be scheduled yet

#### Scenario: No-show changes nothing
- **WHEN** Staff records a No-show on a Confirmed visit
- **THEN** the application keeps its current state and a new proposal can be made

### Requirement: Post-visit conclusion
The system SHALL let authorized Staff of the application's shelter record one final "conclusion after the visit" on the holder application when it is in Approved for Visit, the pet is On Hold, a Completed Adoption Visit of that same application exists with the outcome Further review needed, and no conclusion has been saved. The conclusion SHALL store the deciding Staff, the time, the result, and the visit id, and SHALL keep the original visit outcome unchanged. Suitable SHALL move the application to Approved for Handover; Not suitable SHALL require a reason and apply the rejection, cancellation, and release rules. At most one conclusion SHALL take effect.

#### Scenario: Conclusion suitable
- **GIVEN** a holder whose Completed visit was marked Further review needed
- **WHEN** Staff concludes Suitable
- **THEN** the application is Approved for Handover, the pet stays On Hold, the waitlist stays, and both the original outcome and the conclusion appear in the history

#### Scenario: Conclusion not suitable
- **WHEN** Staff concludes Not suitable with a reason and the pet is still eligible
- **THEN** the application is Rejected, active appointments are Cancelled, the pet is Available, and the waitlist returns to Under Review

#### Scenario: Wrong visit, withdrawn application, or other shelter
- **WHEN** the conclusion cites a visit of another application, targets a withdrawn or closed application, or comes from Staff of another shelter
- **THEN** it is refused and nothing changes

#### Scenario: Pet already Not Ready
- **GIVEN** the pet became Not Ready and the application was closed
- **WHEN** a conclusion is attempted
- **THEN** it is refused

#### Scenario: Two Staff conclude differently
- **WHEN** two Staff submit different conclusions at the same time
- **THEN** exactly one conclusion takes effect, the other is shown the saved result, and there is one event and one notification per recipient

#### Scenario: Repeated conclusion
- **WHEN** the same conclusion is submitted again
- **THEN** the saved result is returned and no second event or notification exists

#### Scenario: A cancelled or no-show visit is not evidence
- **GIVEN** the only visit of the application is Cancelled or No-show
- **WHEN** a conclusion is attempted
- **THEN** it is refused

### Requirement: Handover completion needs the real handover
The system SHALL complete an adoption only when Staff of the application's shelter confirms the physical handover on the Confirmed Adoption Handover appointment of the current holder in Approved for Handover, after a Suitable decision recorded at the visit or by a conclusion. On confirmation the system SHALL, in one transaction, set the appointment and the application to Completed, set the pet to Adopted, close every Waitlisted application with a reason, and notify each party within their own scope. A scheduled or past appointment alone SHALL NOT complete anything.

#### Scenario: Handover before the visit is blocked
- **GIVEN** a holder with no completed visit and Suitable decision
- **WHEN** a handover is proposed or confirmed
- **THEN** it is refused

#### Scenario: Successful handover
- **GIVEN** a holder in Approved for Handover with a Confirmed Adoption Handover
- **WHEN** Staff confirms the physical handover
- **THEN** the appointment and application are Completed, the pet is Adopted, waitlisted applications are Closed with a reason, and the right parties are notified

#### Scenario: Repeated confirmation
- **WHEN** the confirmation is submitted again
- **THEN** the saved result is returned and no effect or notification is repeated

#### Scenario: Time passes without confirmation
- **GIVEN** a Confirmed handover whose time has passed
- **WHEN** nobody confirms
- **THEN** the appointment and application stay as they were

### Requirement: Contracts with the appointment context
The system SHALL expose to the appointment context, as stable contracts that run inside the caller's transaction, the operations to read an application's eligibility for each appointment type, to apply a visit outcome, to save a conclusion, and to complete a handover, and SHALL consume from the appointment context the operation to cancel all active appointments of a request and the read of a Completed visit with its outcome. Neither context SHALL import the other's internal implementation.

#### Scenario: Outcome and appointment change together
- **WHEN** the appointment context records a visit outcome
- **THEN** the appointment and the application are updated in one transaction or not at all

#### Scenario: Ending a request cancels appointments
- **WHEN** an application is rejected, closed, or withdrawn
- **THEN** its Pending Confirmation and Confirmed appointments are Cancelled and Completed, No-show, Declined, and Cancelled ones are kept; after a successful handover the confirmed handover appointment is Completed and any other open appointment is Cancelled
