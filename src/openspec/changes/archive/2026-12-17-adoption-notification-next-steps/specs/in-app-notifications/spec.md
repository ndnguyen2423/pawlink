## MODIFIED Requirements

### Requirement: Every produced notification type is described

The system SHALL describe every notification type that the application produces for intake requests, adoption applications and appointments with a status, an actor and a next step for each kind of recipient that can receive it, including the case where nobody has to act. The set of produced types SHALL be established from events emitted by the real flows, not from a text search of the source. A notification whose type has no description SHALL still show its summary and link. A description SHALL NOT cause any additional notification to be created.

#### Scenario: Coverage of the approved events
- **WHEN** an intake request is submitted, answered, accepted, declined, closed, withdrawn or received, an adoption application is submitted, reviewed, asked for information, answered, selected, waitlisted, released, rejected, closed, withdrawn or completed, or an appointment is proposed, confirmed, declined, replaced, cancelled or marked no-show
- **THEN** the affected User and the shelter each see an entry with a described status and next step

#### Scenario: Unknown type
- **GIVEN** a stored notification whose type has no description
- **WHEN** the owner opens the center
- **THEN** the summary and link are shown and nothing fails

#### Scenario: Question, answer and rejection on an adoption application
- **GIVEN** an adoption application that Staff ask a question about, the applicant answers, and Staff then reject
- **WHEN** the applicant and the shelter open the center
- **THEN** the applicant sees "needs information" with the next step to answer on the application, then a rejection with no action required and a pointer to the reason on the application, and the shelter sees the answer with the next step to review it, each linking to the right page for that role

#### Scenario: Descriptions follow the events of the real flows
- **WHEN** the adoption, appointment and intake flows run end to end in a test and the stored notifications are listed with their recipient kind
- **THEN** every stored type and recipient kind has a description, the center renders its status, actor, next step and link, and a newly added event type without a description makes the test fail

#### Scenario: Privacy and duplicates are unchanged
- **WHEN** the descriptions are shown
- **THEN** another User, another shelter and Staff whose access ended see nothing, and no notification was added to compensate for a missing description
