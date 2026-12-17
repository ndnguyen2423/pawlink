# appointment-scheduling Specification

## Purpose

Lets a User and the Staff of the owning shelter agree a time and place for an adoption visit, an adoption handover, or an intake handover, change or cancel it with a full history, and never let an appointment alter the request it belongs to (UC14-UC17, D1-B, BR07, AC10, AC11).

## Requirements

### Requirement: Every appointment belongs to one request
The system SHALL link each appointment to exactly one request, either an adoption application or an intake request, record its type, proposer, date and time, location, status, and the appointment it replaces when there is one, and SHALL make it visible only to the User who owns the request and to Staff of the request's shelter.

#### Scenario: Visible to both parties only
- **GIVEN** an appointment on U1's application at shelter S1
- **WHEN** U1 and a Staff of S1 open the request
- **THEN** both see the appointment and its history

#### Scenario: Hidden from others
- **WHEN** U2, a Staff of S2, or a guest requests the appointment by link or API
- **THEN** the response is identical to the response for a missing record

### Requirement: Proposing an appointment
The system SHALL let the owner of an active request or Staff of its shelter propose an appointment of an eligible type with a date, a time, and a location, and SHALL save it as Pending Confirmation with the proposer, then notify the other party. Eligibility: an Adoption Visit needs the application in Approved for Visit; an Adoption Handover needs the holder in Approved for Handover after a Suitable decision recorded at the visit or by the conclusion, and is blocked while a Further review outcome is unresolved; an Intake Handover needs the intake request in Accepted for Handover. The system SHALL re-check scope, request state, type, the data, and the existing appointments at write time, and SHALL refuse a proposal when a Confirmed appointment of the same request and type is still in effect.

#### Scenario: Visit proposed by Staff
- **GIVEN** an application in Approved for Visit
- **WHEN** Staff proposes a visit with a valid time and location
- **THEN** one Pending Confirmation visit exists with Staff as proposer, the request state is unchanged, and the User is notified

#### Scenario: Wrong request state for the type
- **WHEN** a handover is proposed for an application that is not the holder in Approved for Handover
- **THEN** the proposal is refused and nothing is saved

#### Scenario: Further review unresolved
- **GIVEN** a holder whose Completed visit has the outcome Further review needed and no conclusion
- **WHEN** a handover is proposed
- **THEN** it is refused

#### Scenario: Request ended or not accessible
- **WHEN** the request is Rejected, Withdrawn, Closed, Completed, Received, or Declined, or the actor has no access
- **THEN** the proposal is refused

#### Scenario: Confirmed appointment already in effect
- **GIVEN** a Confirmed visit for the application
- **WHEN** another visit is proposed
- **THEN** it is refused with a pointer to rescheduling

#### Scenario: Invalid data
- **WHEN** the time is not in the future, the location is empty or longer than 200 characters, or the type is unknown
- **THEN** the invalid fields are named and nothing is saved

### Requirement: Intake handover location is the shelter
For an Intake Handover the system SHALL use the shelter assigned to the intake request as the location and SHALL NOT accept another place.

#### Scenario: Location forced
- **WHEN** an Intake Handover is proposed with a different location
- **THEN** the saved location is the request's shelter

### Requirement: Times are unambiguous
The system SHALL store each appointment time as an absolute instant, SHALL show it to both parties in the time zone of the shelter with the zone named, and SHALL validate the time when saving. The system SHALL NOT impose a minimum notice period or a shelter-wide capacity limit in this change.

#### Scenario: Same moment for both parties
- **WHEN** the User and the Staff open the same appointment
- **THEN** both see the same date and time labelled with the shelter's time zone

### Requirement: Responding to a proposal
The system SHALL let only the authorized recipient, never the proposer, confirm or decline a Pending Confirmation appointment of an active request. Confirming SHALL re-check the responder, the pending state, the request, and that no other appointment of the same request and type is Confirmed, then save Confirmed and notify the proposer. Declining SHALL save Declined with an optional reason and leave the request active.

#### Scenario: Recipient confirms
- **WHEN** the recipient confirms a pending appointment
- **THEN** it is Confirmed and the proposer is notified

#### Scenario: Proposer cannot answer their own proposal
- **WHEN** the proposer tries to confirm or decline
- **THEN** it is refused

#### Scenario: Recipient declines
- **WHEN** the recipient declines with a reason
- **THEN** it is Declined with the reason and the request state is unchanged

#### Scenario: Second confirmation for the same request and type
- **GIVEN** a Confirmed appointment and another Pending Confirmation of the same request and type
- **WHEN** the recipient confirms the second
- **THEN** it is refused and at most one Confirmed appointment exists, including when two confirmations arrive at the same time

#### Scenario: Stale or ended
- **WHEN** the appointment was already answered, or the request ended
- **THEN** the action is refused and the current state is shown to authorized participants only

### Requirement: Proposing a different time
The system SHALL let the recipient of a Pending Confirmation appointment counter-propose: the old appointment becomes Declined with the reason that a different time was proposed, and a new Pending Confirmation appointment is created, linked to it, in the same transaction. The system SHALL let either authorized party change a Confirmed appointment: the old appointment becomes Cancelled immediately and a linked Pending Confirmation appointment is created in the same transaction. The party's intent, counter or reschedule, SHALL be chosen explicitly on the screen and sent with the request together with the state the party saw. After checking permission, party, scope, appointment type and request eligibility under the lock, the system SHALL accept a counter only for an appointment that is still Pending Confirmation and a reschedule only for one that is still Confirmed, and SHALL NOT turn one intent into the other. When the stored state differs from the state the party saw, the system SHALL return a conflict before writing anything and show the current appointment. The screen for a Confirmed appointment SHALL state that the current time is cancelled at once. If the creation of the replacement fails, the old appointment SHALL remain unchanged. If a replacement is declined, the old appointment SHALL stay Cancelled and SHALL NOT be restored.

#### Scenario: Counter a pending proposal
- **WHEN** the recipient proposes another time
- **THEN** the old proposal is Declined and a new linked Pending Confirmation exists

#### Scenario: Reschedule a Confirmed appointment
- **WHEN** either party proposes a new time for a Confirmed appointment
- **THEN** the old appointment is Cancelled and a new Pending Confirmation linked to it exists, with the request state unchanged

#### Scenario: Replacement declined
- **GIVEN** a Cancelled appointment and its Declined replacement
- **WHEN** the history is read
- **THEN** the old appointment is still Cancelled, the chain is traceable, and a fresh proposal is needed

#### Scenario: Failure while replacing
- **WHEN** creating the replacement fails after the old appointment was updated
- **THEN** after reload the old appointment is unchanged and no replacement exists

#### Scenario: Invalid replacement slot
- **WHEN** the new time is invalid
- **THEN** it is refused and the current appointment is kept

#### Scenario: Counter from a stale form
- **GIVEN** the recipient has a Pending Confirmation appointment A open in two tabs, opens the counter form in the first, and confirms A in the second
- **WHEN** the first tab sends a valid new time B
- **THEN** a conflict is returned, A stays Confirmed, and no appointment, history entry or notification is created

#### Scenario: Intent is never switched by the server
- **WHEN** a request names counter for a Confirmed appointment, or reschedule for a Pending Confirmation one
- **THEN** it is refused and nothing is written

#### Scenario: Same rule for adoption and intake requests
- **WHEN** the stale counter is repeated on an adoption visit and on an intake handover
- **THEN** both are refused in the same way and the Confirmed appointment is kept

#### Scenario: Both parties act at once
- **WHEN** one party confirms and the other counters the same Pending Confirmation appointment at the same time
- **THEN** exactly one of them takes effect and the history and notifications match it

### Requirement: Cancelling an appointment
The system SHALL let either authorized party cancel a Pending Confirmation or Confirmed appointment after confirming, with an optional reason, saving Cancelled with actor and time and notifying the other party. Cancelling SHALL NOT change the status of the request.

#### Scenario: Cancel
- **WHEN** a party confirms cancellation of a Confirmed visit
- **THEN** the visit is Cancelled with actor and time, the application keeps its status, and the other party is notified

#### Scenario: Keep the appointment
- **WHEN** the actor dismisses the confirmation
- **THEN** nothing changes

#### Scenario: Already terminal or out of scope
- **WHEN** the appointment is already Cancelled, Declined, Completed, or No-show, or the actor has no scope
- **THEN** the action is refused and the history is intact

### Requirement: Ending a request ends its open appointments
When a request ends (an adoption application becomes Rejected, Withdrawn, Closed, or Completed; an intake request becomes Declined, Withdrawn, Closed, or Received), the system SHALL cancel its Pending Confirmation and Confirmed appointments and SHALL keep Completed, No-show, Declined, and Cancelled appointments unchanged, in the same transaction as the ending. The one exception is a successful handover or receipt: the Confirmed handover appointment that was confirmed is Completed by that event (see `appointment-outcomes` and `intake-handover`), and any other open appointment of the request is cancelled.

#### Scenario: Withdrawal cancels open appointments
- **GIVEN** a request with one Confirmed and one Pending Confirmation appointment and one Completed one
- **WHEN** the request ends by withdrawal
- **THEN** the first two are Cancelled and the Completed one is unchanged

#### Scenario: Successful handover keeps its own appointment completed
- **GIVEN** a holder with a Confirmed Adoption Handover and a stale Pending visit proposal
- **WHEN** Staff confirms the physical handover
- **THEN** the handover appointment is Completed and the stale Pending proposal is Cancelled

### Requirement: History and notifications
The system SHALL keep an append-only history of every appointment event with actor, time, and reason, and SHALL send notifications through the notification inbox for proposals, confirmations, declines, cancellations, and replacements to the party concerned only.

#### Scenario: History traceable
- **WHEN** an appointment is rescheduled twice
- **THEN** the history shows each appointment, who acted, when, and the reason

#### Scenario: Notification privacy
- **WHEN** an appointment event notifies a User
- **THEN** the text names only that User's own request
