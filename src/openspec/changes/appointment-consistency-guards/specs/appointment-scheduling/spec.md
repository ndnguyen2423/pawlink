## ADDED Requirements

### Requirement: An ended request refuses decline and cancel

The system SHALL, under the appointment lock and before writing anything, refuse to decline or cancel an appointment whose request has ended: an adoption application that is Rejected, Withdrawn, Closed or Completed, or an intake request that is Declined, Withdrawn, Closed or Received. The refusal SHALL leave the appointment, its history and the notifications unchanged and SHALL create no event and no notification. The system SHALL NOT refuse a valid decline or cancel on a request that is still active only because the type of that appointment is no longer eligible. The actions offered on the screen SHALL be the same as the actions the server accepts.

#### Scenario: Pending appointment left on an ended adoption application
- **GIVEN** older data with a Pending Confirmation appointment proposed by Staff on an adoption application that is Withdrawn, Rejected or Closed
- **WHEN** the owner declines it, or either party cancels it
- **THEN** the action is refused, the appointment stays as it was, and no history entry and no notification is created

#### Scenario: Pending appointment left on an ended intake request
- **GIVEN** older data with a Pending Confirmation appointment on an intake request that is Withdrawn or Declined
- **WHEN** either party declines or cancels it
- **THEN** the action is refused in the same way and nothing is written

#### Scenario: Active request whose visit is no longer eligible
- **GIVEN** an active application whose Adoption Visit is no longer eligible and a Pending Confirmation visit on it
- **WHEN** either authorized party declines or cancels that visit
- **THEN** the action is accepted, the visit is Declined or Cancelled, and the other party is notified once

#### Scenario: Two actions race on an ending request
- **WHEN** a decline or cancel and the ending of the request happen at the same time
- **THEN** exactly one order takes effect: either the appointment is declined or cancelled before the request ends, or the ending cancels it and the later action is refused; the history and notifications match that order

#### Scenario: Normal withdrawal is unchanged
- **GIVEN** a request with a Confirmed and a Pending Confirmation appointment
- **WHEN** the request ends by withdrawal
- **THEN** both appointments are Cancelled in the same transaction, as before
