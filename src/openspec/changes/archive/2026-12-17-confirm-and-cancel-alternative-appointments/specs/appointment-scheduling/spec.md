## MODIFIED Requirements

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

## ADDED Requirements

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
