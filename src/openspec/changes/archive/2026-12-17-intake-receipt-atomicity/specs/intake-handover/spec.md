## MODIFIED Requirements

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
