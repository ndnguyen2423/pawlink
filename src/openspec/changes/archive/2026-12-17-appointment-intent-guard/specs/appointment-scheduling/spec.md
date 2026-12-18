## MODIFIED Requirements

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
