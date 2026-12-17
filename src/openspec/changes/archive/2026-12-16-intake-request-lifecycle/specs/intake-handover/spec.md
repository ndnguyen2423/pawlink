## MODIFIED Requirements

### Requirement: Minimal intake request, seeded and labelled simulated
The system SHALL store intake requests with owner, shelter, type (Owner Surrender or Found Animal) and status, and SHALL include seeded requests in Accepted for Handover owned by the seeded Users and belonging to the seeded shelters. Seeded requests SHALL be marked as simulated data in the interface; requests created through the submission screen SHALL NOT be. Submission and review screens are provided by the capabilities `intake-submission` and `intake-review`.

#### Scenario: Simulated source is visible
- **WHEN** the owning User or Staff opens a seeded intake request
- **THEN** the page states that the request is simulated demo data

#### Scenario: Created requests are not simulated
- **WHEN** the owner or Staff opens a request that the User submitted
- **THEN** the page does not claim it is simulated

### Requirement: Confirming that the animal was received
The system SHALL let authorized Staff of the request's shelter confirm, on an intake request in Accepted for Handover after the physical handover, that the animal was received, and SHALL in one transaction record the receipt with actor and time, set the request to Received, create or link exactly one internal pet record with availability Not Ready and listing Draft, complete the Confirmed Intake Handover appointment if there is one, and notify the User. Receipt SHALL be allowed with or without an appointment, because Staff may take the animal directly. Accepting a request, an appointment being proposed, Confirmed or past, or a Cancelled or No-show appointment SHALL NOT by themselves produce Received or a pet record. A repeated or concurrent confirmation SHALL return the saved receipt and the same pet record without creating a second one.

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
