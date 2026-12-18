# intake-submission Specification

## Purpose

Lets a signed-in User create and follow an Owner Surrender or Found Animal intake request without any pet record or receipt being created (UC12, UC09, D7-A, BR01, BR12, BR13, AC01, AC12).

## Requirements

### Requirement: Submitting an intake request

The system SHALL let a signed-in User submit an intake request of type Owner Surrender or Found Animal to a shelter that accepts intake. Owner Surrender SHALL require animal details (name, species, short description), the current carer and the reason for surrender. Found Animal SHALL require the time and place the animal was found, identifying features and the observed condition. The system SHALL validate every field on the server, take the owner only from the session, save the request as Submitted for the chosen shelter with a history entry, notify the shelter's authorised Staff, and SHALL NOT create a pet record or a receipt. Fields from the other type SHALL be ignored and not stored.

#### Scenario: One request of each type

- **GIVEN** a signed-in User and a shelter that accepts intake
- **WHEN** the User submits a valid Owner Surrender and then a valid Found Animal
- **THEN** two requests exist for that User and shelter with status Submitted, each with its own code, a first history entry and no pet record

#### Scenario: Missing or invalid information

- **WHEN** a required field is empty, too long, an unknown species is chosen or the found time is in the future
- **THEN** nothing is created, the invalid fields are named and the entered values are kept

#### Scenario: Guest or expired session

- **WHEN** a Guest or a User whose session has expired submits
- **THEN** nothing is created and the person is asked to sign in first

#### Scenario: Shelter cannot receive intake

- **WHEN** the chosen shelter is unknown or does not accept intake
- **THEN** nothing is created and the User can choose another shelter

#### Scenario: Owner comes only from the session

- **WHEN** the submission carries another user id or shelter scope in its fields
- **THEN** those values are ignored and the request belongs to the signed-in User

#### Scenario: Staff are notified within their shelter only

- **WHEN** a request is submitted to shelter S1
- **THEN** Staff of S1 receive one notification and no other shelter or User does

### Requirement: Tracking personal intake requests

The system SHALL list the signed-in User's own intake requests, newest first, with code, type, shelter, status and submission time, and SHALL show a request's saved details, status history, information questions and answers, and appointments only to its owner and to Staff of its shelter. A request that is missing, malformed or belongs to someone else SHALL look identical to a missing one. Seeded requests SHALL remain labelled as simulated and requests created by a User SHALL NOT be labelled so.

#### Scenario: Reload keeps the request

- **WHEN** the User reloads the list after submitting
- **THEN** the request appears with the same code and the status Submitted

#### Scenario: Other people cannot read it

- **WHEN** another User, a Guest or Staff of another shelter opens the direct link
- **THEN** access is denied identically to a missing record

#### Scenario: Simulated label only for seeded data

- **WHEN** the User opens a seeded request and one they created
- **THEN** only the seeded one states that it is simulated demo data

### Requirement: Selected shelter intake policy

For both intake types the form SHALL offer access to the selected shelter's intake policy before submission. The server SHALL validate the destination and record its current optional version without adoption acknowledgement.

#### Scenario: Select or change destination

- **GIVEN** the user enters directly or from an accepting shelter's profile
- **WHEN** a valid shelter is selected or preselected
- **THEN** the form links to that shelter's intake section
- **AND** changing the selection immediately updates the link and validation errors preserve the selected shelter and link

#### Scenario: No published policy

- **WHEN** the selected shelter has no published intake policy
- **THEN** the form offers contact guidance and the user may still submit a valid request

#### Scenario: Submission after changing shelter

- **WHEN** the user changes from shelter A to B and submits a valid request
- **THEN** the request records B and B's current intake policy version if present
- **AND** previous submissions retain their original versions
