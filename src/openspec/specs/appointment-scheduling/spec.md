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

The system SHALL allow only the authorized recipient of a Pending Confirmation appointment on an active request to confirm or decline it. A proposer SHALL NOT answer their own proposal. Before confirmation the system SHALL recheck current access, the pending state, eligibility of the appointment type under UC14 and absence of another active confirmation for that request and type. It SHALL apply D9-A in the same transaction as confirmation. Declining SHALL affect only the selected proposal, record an optional reason, notify the proposer and leave the request active.

#### Scenario: Recipient confirms

- **GIVEN** an eligible proposal with no alternatives
- **WHEN** its recipient confirms it
- **THEN** the appointment is Confirmed and the proposer is notified

#### Scenario: Proposer cannot answer their own proposal

- **GIVEN** a pending proposal
- **WHEN** the proposer, another user or staff from another shelter tries to answer it
- **THEN** the action is refused without a change, notification or disclosure of private details

#### Scenario: Recipient declines

- **GIVEN** two pending proposals A and B
- **WHEN** the recipient declines A with a reason
- **THEN** A alone becomes Declined, B stays pending, the request stays active and the proposer is notified

#### Scenario: Second confirmation for the same request and type

- **GIVEN** older data with a Confirmed appointment and another pending one for the same request and type
- **WHEN** the recipient tries to confirm the second
- **THEN** the second confirmation is refused and the existing confirmation remains intact

#### Scenario: Stale or ended

- **GIVEN** an appointment that has already been answered or belongs to an ended request
- **WHEN** a response arrives
- **THEN** it is refused and only an authorized party may see the current state

#### Scenario: A stale visit cannot be confirmed after approval for handover

- **GIVEN** a legacy Pending Confirmation Adoption Visit on an application already Approved for Handover
- **WHEN** its authorized recipient confirms it
- **THEN** the result is a conflict because the visit is ineligible, and the pending row, request, histories and inboxes are unchanged

### Requirement: Proposing a different time

The system SHALL let the recipient of a Pending Confirmation appointment counter-propose: the old appointment becomes Declined with the reason that a different time was proposed, and a new Pending Confirmation appointment is created, linked to it, in the same transaction. The system SHALL let either authorized party change a Confirmed appointment: the old appointment becomes Cancelled immediately and a linked Pending Confirmation appointment is created in the same transaction. The party's intent, counter or reschedule, SHALL be chosen explicitly on the screen and sent with the request together with the state the party saw. After checking permission, party, scope, appointment type and request eligibility under the lock, the system SHALL accept a counter only for an appointment that is still Pending Confirmation and a reschedule only for one that is still Confirmed, and SHALL NOT turn one intent into the other. When the stored state differs from the state the party saw, the system SHALL return a conflict before writing anything and show the current appointment. The screen for a Confirmed appointment SHALL state that the current time is cancelled at once. If the creation of the replacement fails, the old appointment SHALL remain unchanged. If a replacement is declined, the old appointment SHALL stay Cancelled and SHALL NOT be restored. A counterproposal or a reschedule SHALL NOT cancel, decline or revive any other appointment of the request, and the type eligibility of UC14 SHALL be checked again before the old appointment is changed. The system SHALL also refuse a counter of a Pending Confirmation appointment while another appointment of the same request and type is Confirmed, returning a conflict before writing anything; that other appointment, not the screen the party saw, decides, so a stale screen is not required. A reschedule of the Confirmed appointment itself SHALL stay allowed when the request is still eligible.

#### Scenario: Counter a pending proposal

- **GIVEN** two eligible pending times
- **WHEN** the recipient proposes another time for one of them
- **THEN** only that proposal becomes Declined and a new linked Pending Confirmation is created without cancelling the other pending time

#### Scenario: Reschedule a Confirmed appointment

- **GIVEN** a confirmed appointment that remains eligible
- **WHEN** either authorized party offers another valid time
- **THEN** the old appointment becomes Cancelled and a linked pending replacement is created without changing the request or reviving alternatives

#### Scenario: Replacement declined

- **GIVEN** a cancelled appointment and its pending replacement
- **WHEN** the recipient declines the replacement
- **THEN** the original stays Cancelled, the chain remains traceable and a fresh proposal is needed

#### Scenario: Failure while replacing

- **GIVEN** an authorized replacement attempt
- **WHEN** creating the replacement fails after updating the old appointment
- **THEN** the original state is restored and no new appointment, event or notification persists

#### Scenario: Invalid replacement slot

- **GIVEN** a current appointment
- **WHEN** an invalid time is offered
- **THEN** the change is refused and the current appointment is kept

#### Scenario: Counter from a stale form
- **GIVEN** the recipient has a Pending Confirmation appointment A open in two tabs, opens the counter form in the first, and confirms A in the second
- **WHEN** the first tab sends a valid new time B
- **THEN** a conflict is returned, A stays Confirmed, and no appointment, history entry or notification is created

#### Scenario: Counter while another time is already Confirmed
- **GIVEN** older data with appointment A Confirmed and appointment B Pending Confirmation for the same request and type, and the recipient opens the counter form for B
- **WHEN** the recipient sends a valid new time for B
- **THEN** a conflict is returned, A stays Confirmed, B stays Pending Confirmation, and no new appointment, history entry or notification is created
- **AND** the same holds for an adoption visit and for an intake handover
- **AND** a reschedule of A itself is still accepted when the request is eligible

#### Scenario: Intent is never switched by the server
- **WHEN** a request names counter for a Confirmed appointment, or reschedule for a Pending Confirmation one
- **THEN** it is refused and nothing is written

#### Scenario: Same rule for adoption and intake requests
- **WHEN** the stale counter is repeated on an adoption visit and on an intake handover
- **THEN** both are refused in the same way and the Confirmed appointment is kept

#### Scenario: Both parties act at once
- **WHEN** one party confirms and the other counters the same Pending Confirmation appointment at the same time
- **THEN** exactly one of them takes effect and the history and notifications match it

#### Scenario: A stale visit cannot be replaced after approval for handover

- **GIVEN** an application already Approved for Handover and a legacy Adoption Visit still pending or confirmed
- **WHEN** an otherwise authorized party attempts to counter or reschedule it
- **THEN** the type is ineligible and a conflict is returned before a decline, cancellation, replacement, history entry or notification is written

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

### Requirement: Confirming one time cancels its pending alternatives

For Adoption Visit, Adoption Handover and Intake Handover the system SHALL allow multiple eligible pending proposals. On successful confirmation it SHALL cancel every other Pending Confirmation appointment of that same request and type, regardless of proposer. It SHALL record the exact reason `Another appointment confirmed`, the cause, time and reference to the winning confirmation in each affected history. It SHALL commit the selection, cancellations, history and combined inbox updates together. The request status SHALL remain unchanged. Cancelled alternatives SHALL never reopen automatically.

#### Scenario: Choose B out of A, B and C

- **GIVEN** pending alternatives A, B and C on one request and type, with another request, another type and terminal history as controls
- **WHEN** the authorized recipient confirms B
- **THEN** B is Confirmed, A and C are Cancelled with the recorded reason and history, and all controls remain unchanged
- **AND** each party receives one summary of the result

#### Scenario: Two choices race or a confirmation is repeated

- **GIVEN** two pending alternatives for the same request and type
- **WHEN** their confirmations arrive concurrently and the successful request is retried
- **THEN** exactly one is Confirmed, the other is Cancelled and the retry creates no additional history or notifications

#### Scenario: A write fails

- **GIVEN** several pending alternatives
- **WHEN** cancellation, recording history or delivery to either inbox fails before commit
- **THEN** every appointment stays pending and no partial state, event or notification is persisted

#### Scenario: The selected time is later lost

- **GIVEN** A and C were cancelled when B was confirmed
- **WHEN** B is cancelled, replaced or recorded as No-show
- **THEN** A and C stay Cancelled, and using either time again requires a fresh eligible proposal
