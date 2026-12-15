# appointment-outcomes Specification

## Purpose

Defines how Staff record what actually happened at an appointment: completion, the visit outcome, a no-show, and a confirmed physical handover, so that a scheduled time alone never completes a request (UC22, BR08, AC09, AC11, NFR-04, NFR-09).

## Requirements

### Requirement: Completion is never automatic
The system SHALL move an appointment to Completed or No-show only when authorized Staff of the request's shelter records it for a Confirmed appointment, and SHALL NOT change an appointment or its request because the scheduled time passed.

#### Scenario: Time passes
- **GIVEN** a Confirmed appointment whose time has passed
- **WHEN** nobody records an outcome
- **THEN** the appointment stays Confirmed and the request is unchanged

#### Scenario: Only Staff of the shelter
- **WHEN** the owning User or Staff of another shelter tries to record an outcome
- **THEN** it is refused and nothing changes

### Requirement: Recording a visit outcome
The system SHALL let authorized Staff, on a Confirmed Adoption Visit of the current holder in Approved for Visit, confirm that the visit took place and record one outcome: Suitable, Not suitable with a required reason, or Further review needed. The system SHALL save the visit as Completed and apply the adoption effects through the contract of `adoption-applications` in the same transaction: Suitable gives Approved for Handover; Not suitable gives Rejected with release rules; Further review needed keeps the application, the pet hold, and the waitlist and blocks handover scheduling.

#### Scenario: Each outcome
- **WHEN** Staff records Suitable, Not suitable, or Further review needed on independent data
- **THEN** all three visits are Completed and the application ends in Approved for Handover, Rejected, or Approved for Visit respectively

#### Scenario: Visit not Confirmed or wrong application
- **WHEN** the appointment is Pending, Cancelled, or belongs to another application than the holder
- **THEN** recording is refused

#### Scenario: Handover while review is open
- **GIVEN** the outcome Further review needed with no conclusion
- **WHEN** a handover is proposed
- **THEN** it is refused until a Suitable conclusion exists

#### Scenario: Repeated recording
- **WHEN** the same outcome is submitted again
- **THEN** the saved result is returned with no second event or notification

### Requirement: Recording a no-show
The system SHALL let authorized Staff record No-show on a Confirmed appointment, with the absent party when it is known, and SHALL leave the request unchanged so that a new proposal can be made.

#### Scenario: No-show
- **WHEN** Staff records a no-show on a Confirmed visit
- **THEN** the visit is No-show, the application keeps its state, and a new visit can be proposed

### Requirement: Confirming a physical adoption handover
The system SHALL let authorized Staff confirm the physical handover on a Confirmed Adoption Handover of the current holder in Approved for Handover, after a Suitable decision at the visit or by conclusion, and SHALL complete the appointment and apply the adoption completion through the contract of `adoption-applications` in the same transaction. A confirmation before the visit decision, on an appointment that is not Confirmed, or on a request that is no longer actionable SHALL be refused. A repeated confirmation SHALL return the saved outcome.

#### Scenario: Too early
- **WHEN** a handover confirmation is attempted before a completed visit with a Suitable decision
- **THEN** it is refused

#### Scenario: Valid handover
- **WHEN** Staff confirms the handover of a Confirmed Adoption Handover
- **THEN** the appointment and application are Completed, the pet is Adopted, waitlisted applications are Closed with a reason, and the right parties are notified

#### Scenario: Confirmation sent twice
- **WHEN** the same confirmation is submitted twice
- **THEN** the effects and notifications happen once

### Requirement: Outcome screens
The system SHALL give Staff, on the request page of their shelter, only the outcome actions that are valid for the appointment's type and state, and SHALL show Users the recorded outcome of their own appointments.

#### Scenario: Valid actions only
- **GIVEN** a Confirmed visit
- **WHEN** Staff opens it
- **THEN** the screen offers the three outcomes and No-show, and offers nothing for a Pending appointment

#### Scenario: User view
- **WHEN** the owning User opens a Completed visit
- **THEN** the User sees the recorded outcome of their own request
