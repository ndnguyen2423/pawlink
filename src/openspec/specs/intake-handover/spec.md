# intake-handover Specification

## Purpose

Lets the Intake Handover appointment, the Staff confirmation that the animal was received, and the User's withdrawal before receipt run end to end on an intake request, whether it was submitted through the form or seeded as simulated demo data; submission and review are covered by `intake-submission` and `intake-review` (UC14 A3, UC23, UC25, D3-A, BR06, AC12, AC13).

## Requirements

### Requirement: Minimal intake request, seeded and labelled simulated
The system SHALL store intake requests with owner, shelter, type (Owner Surrender or Found Animal) and status, and SHALL include seeded requests in Accepted for Handover owned by the seeded Users and belonging to the seeded shelters. Seeded requests SHALL be marked as simulated data in the interface; requests created through the submission screen SHALL NOT be. Submission and review screens are provided by the capabilities `intake-submission` and `intake-review`.

#### Scenario: Simulated source is visible
- **WHEN** the owning User or Staff opens a seeded intake request
- **THEN** the page states that the request is simulated demo data

#### Scenario: Created requests are not simulated
- **WHEN** the owner or Staff opens a request that the User submitted
- **THEN** the page does not claim it is simulated

### Requirement: Viewing an intake request
The system SHALL let the owning User and Staff of the request's shelter open the intake request with its status, history, and appointments, and SHALL deny everyone else identically to a missing record.

#### Scenario: Owner and shelter Staff
- **WHEN** U1 and a Staff of S1 open U1's intake request
- **THEN** both see its status and appointments

#### Scenario: Others denied
- **WHEN** U2 or a Staff of S2 opens it
- **THEN** access is denied identically to a missing record

### Requirement: Confirming that the animal was received
The system SHALL let authorized Staff of the request's shelter confirm, on an intake request in Accepted for Handover after the physical handover, that the animal was received, and SHALL in one transaction record the receipt with actor and time, set the request to Received, create or link exactly one internal pet record with availability Not Ready and listing Draft, complete the Confirmed Intake Handover appointment if there is one, and notify the User. Receipt SHALL be allowed with or without an appointment, because Staff may take the animal directly. Accepting a request, an appointment being proposed, Confirmed or past, or a Cancelled or No-show appointment SHALL NOT by themselves produce Received or a pet record. A repeated or concurrent confirmation SHALL return the saved receipt and the same pet record without creating a second one. The receipt, its history entry, the change of every open linked appointment, the pet record and the notification SHALL be one all-or-nothing operation: when any of those steps is refused or fails, the system SHALL return a refusal and SHALL leave the request, its appointments, history, pet records and notifications exactly as they were. Before changing anything the system SHALL check that every open appointment linked to the request is an Intake Handover of the same request and the same shelter, and it SHALL refuse the receipt if one is not; it SHALL NOT confirm a handover or create a pet record to repair inconsistent data.

#### Scenario: Received after the real handover
- **GIVEN** an intake request in Accepted for Handover with a Confirmed Intake Handover
- **WHEN** Staff confirms the receipt
- **THEN** the request is Received, exactly one pet record exists linked to it with Not Ready and Draft, the appointment is Completed and the User is notified

#### Scenario: Direct receipt without an appointment
- **GIVEN** an accepted request with no appointment
- **WHEN** Staff of its shelter confirms that the animal was received
- **THEN** the request is Received and exactly one Draft, Not Ready pet record exists

#### Scenario: Acceptance and scheduling create no pet
- **WHEN** the request is accepted, or its handover appointment is proposed, Confirmed, cancelled or marked No-show, or its time passes
- **THEN** the request stays Accepted for Handover and no pet record exists

#### Scenario: Repeated or concurrent confirmation
- **WHEN** the confirmation is sent twice or by two Staff at once
- **THEN** one pet record exists and the saved receipt is returned

#### Scenario: Request not eligible
- **WHEN** the request is Submitted, Under Review, Needs Information, Withdrawn, Declined or Closed, or the Staff belongs to another shelter
- **THEN** the confirmation is refused without exposing details and no pet record is written

#### Scenario: New pet is not public
- **WHEN** the pet record is created
- **THEN** it does not appear in Discover, in the catalogue API, or at a public pet URL

#### Scenario: Linked appointment refuses completion

- **GIVEN** an accepted request at shelter S1 with a Confirmed Intake Handover appointment that belongs to shelter S2 (inconsistent data)
- **WHEN** Staff of S1 confirm the receipt
- **THEN** the request stays Accepted for Handover with no receiver and no receipt time, the appointment is unchanged, and no history entry, pet record or notification is created

#### Scenario: Failure after the status was written

- **WHEN** creating the pet record or delivering the notification fails during the receipt
- **THEN** after reload the request is still Accepted for Handover and nothing else changed

#### Scenario: A refused receipt can be retried

- **GIVEN** a receipt that was refused and left everything unchanged
- **WHEN** the data is corrected and Staff confirm again
- **THEN** the receipt succeeds once with one pet record

### Requirement: Withdrawing an intake request before receipt
The system SHALL let the owner withdraw an intake request in Submitted, Under Review, Needs Information, or Accepted for Handover after confirming, with an optional reason, SHALL save Withdrawn with actor and time, cancel its Pending Confirmation and Confirmed appointments, and SHALL NOT create a pet record.

#### Scenario: Withdraw before receipt
- **GIVEN** an accepted request with a Confirmed Intake Handover
- **WHEN** the owner confirms withdrawal
- **THEN** the request is Withdrawn, the appointment is Cancelled, and no pet record exists

#### Scenario: After receipt
- **GIVEN** the request is Received
- **WHEN** the owner tries to withdraw
- **THEN** it is refused

### Requirement: Staff notification of intake events
The system SHALL notify the shelter workspace when an intake appointment is proposed, confirmed, declined, cancelled, or replaced, and when the owner withdraws, and SHALL notify the User of the shelter's actions, through the notification inbox.

#### Scenario: Shelter sees the event
- **WHEN** the User confirms an Intake Handover proposed by Staff
- **THEN** the Staff of the shelter sees the notification and no other shelter does
