## MODIFIED Requirements

### Requirement: Notification center
The system SHALL let a signed-in actor open a notification center that lists their notifications newest first, with an empty state when there are none. Each entry SHALL show when it happened, what happened, the new status, who has to act next and the next step, and SHALL link to the record it concerns. Viewing SHALL NOT change any business state.

#### Scenario: Empty inbox
- **WHEN** an actor with no notifications opens the center
- **THEN** an empty state is shown and the workspace stays usable

#### Scenario: Viewing changes nothing
- **WHEN** an actor opens the center and a notification
- **THEN** no application, intake request, appointment, or pet record is modified

#### Scenario: Status, actor and next step are shown
- **GIVEN** Staff asked a User for information on an intake request
- **WHEN** the User opens the center
- **THEN** the entry says the request needs information, that the User has to act, that the next step is to answer, and links to that request

#### Scenario: The same event reads differently for each side
- **WHEN** the User answers that question
- **THEN** the shelter's entry says the request is under review again and that Staff has to act, while the User's own page shows no pending action

## ADDED Requirements

### Requirement: Every produced notification type is described

The system SHALL describe every notification type that the application produces for intake requests, adoption applications and appointments with a status, an actor and a next step for each kind of recipient. A notification whose type has no description SHALL still show its summary and link.

#### Scenario: Coverage of the approved events
- **WHEN** an intake request is submitted, answered, accepted, declined, closed, withdrawn or received, an adoption application changes hold or waitlist state or is completed, or an appointment is proposed, confirmed, declined, replaced, cancelled or marked no-show
- **THEN** the affected User and the shelter each see an entry with a described status and next step

#### Scenario: Unknown type
- **GIVEN** a stored notification whose type has no description
- **WHEN** the owner opens the center
- **THEN** the summary and link are shown and nothing fails

### Requirement: No surplus notifications

The system SHALL create no notification for a repeated submission of the same action, for an operation that failed or was rolled back, or for an action refused because the request or appointment is no longer in a valid state. When one confirmation cancels alternative appointments, the system SHALL create exactly one combined notification for the owner and one for the owning shelter.

#### Scenario: Repeated action

- **WHEN** the same confirmation, answer or decision is submitted twice
- **THEN** each recipient still has one notification for that event

#### Scenario: Failure

- **WHEN** an operation fails after changing some records
- **THEN** every record and every notification of that operation is rolled back

#### Scenario: Stale appointment

- **GIVEN** a pending visit left on a request that is already approved for handover
- **WHEN** a party tries to confirm or counter it
- **THEN** the action is refused and no notification is created

#### Scenario: One of several times chosen

- **WHEN** the recipient confirms one of three proposed times
- **THEN** the owner and the shelter each receive exactly one notification and no per-time alert

### Requirement: Notifications never cross a boundary

The system SHALL show a notification only to its recipient: a User their own, Staff only those of shelters where their membership is active when the page is read. A link SHALL open the record only after the target page authorises the reader again.

#### Scenario: Other User or shelter

- **WHEN** another User or Staff of another shelter opens the center or follows a copied link
- **THEN** they see none of the entry's details and the link opens a neutral not-found

#### Scenario: Role switch and revoked access

- **GIVEN** a Staff member whose shelter membership was revoked
- **WHEN** they open the center or an old link
- **THEN** shelter entries are not listed and the link leads to the no-access page without data
