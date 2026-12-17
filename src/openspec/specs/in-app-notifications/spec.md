# in-app-notifications Specification

## Purpose

Gives each User and each shelter a private in-app inbox for important request, hold, appointment, and handover events, without ever revealing another applicant's identity or content (UC27, D6-A, BR12, AC15).

## Requirements

### Requirement: Events create notifications atomically with the business change
The system SHALL create the notifications for a business event in the same database transaction as the change that caused the event, so that a committed change always has its notifications and a rolled-back change has none. The events covered are: an application submitted, moved to review, asked for information, answered, selected as holder, waitlisted, released, rejected, closed, withdrawn, and completed; a pet put On Hold or released; an appointment proposed, confirmed, declined, cancelled, replaced, or recorded; and a handover confirmed.

#### Scenario: Notification committed with the change
- **WHEN** Staff approves an application for a visit
- **THEN** the application change and its notifications are visible together after the operation

#### Scenario: Failed operation leaves nothing behind
- **WHEN** an operation fails after some of its steps ran
- **THEN** no notification from that operation exists

### Requirement: Notifications are scoped to the right recipients
Each notification SHALL name exactly one recipient: a User, or a shelter workspace. A User SHALL receive only events about their own requests and appointments. A shelter workspace notification SHALL be visible only to Staff with an active membership in that shelter. A notification SHALL NOT contain the identity or content of another applicant.

#### Scenario: Competing applicant learns only their own status
- **GIVEN** U1 and U2 applied for the same pet and Staff chose U1
- **WHEN** U2 opens the notification center
- **THEN** U2 sees that their own application is waitlisted and sees nothing naming U1

#### Scenario: Staff sees only their shelter's events
- **GIVEN** a Staff of shelter S2
- **WHEN** the Staff opens the notification center
- **THEN** no event of shelter S1 is shown

### Requirement: No duplicate notifications for a repeated event
The system SHALL create at most one notification per event and recipient, so a retried, repeated, or concurrent submission of the same action produces one notification.

#### Scenario: Repeated confirmation
- **GIVEN** an action that already succeeded
- **WHEN** the same action is submitted again
- **THEN** the saved result is returned and each recipient still has exactly one notification for the event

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

### Requirement: Links re-check access
Opening the request or appointment behind a notification SHALL re-run the normal authorization for that record. If the actor no longer has access, the system SHALL block navigation without exposing the record.

#### Scenario: Staff access revoked after the notification
- **GIVEN** a notification for shelter S1 and a Staff whose membership was then revoked
- **WHEN** the Staff follows its link
- **THEN** access is blocked and no record data is shown

#### Scenario: Target unavailable
- **GIVEN** a notification whose request is no longer accessible to the actor
- **WHEN** the actor follows its link
- **THEN** a neutral message is shown

### Requirement: Read marking and retention are out of scope
The system SHALL NOT implement read or unread state, retention periods, reminders, or email delivery in this change, because those defaults are still open (OP03).

#### Scenario: No read state
- **WHEN** a notification is displayed
- **THEN** it carries no read or unread marker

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

### Requirement: Group a confirmation and its automatic cancellations

When confirmation cancels one or more alternatives under D9-A, the system SHALL create one combined in-app update for the request owner and one for the owning shelter workspace within the same business transaction. Each update SHALL identify the confirmed time. When the discarded alternatives fit the summary limit of 500 characters, each update SHALL also list them; when they do not, each update SHALL keep the confirmed time, state how many other appointments were cancelled and point to the appointment history, so that choosing one of many times is never refused because of the summary length. These two updates SHALL cover the proposer notification and all automatic cancellations without additional alerts. Each recipient SHALL have access only to their own scope.

#### Scenario: One result per party

- **GIVEN** three proposed visit times A, B and C for one owner and shelter
- **WHEN** the recipient confirms B and A and C are automatically cancelled
- **THEN** the owner and shelter each receive one summary identifying B and the cancelled alternatives
- **AND** no separate confirmation or cancellation alert is added for that choice

#### Scenario: No private details cross a boundary

- **GIVEN** a combined update for one owner and shelter
- **WHEN** another user or a staff member outside that shelter opens the inbox or follows the link
- **THEN** the event and its appointment details are not disclosed

#### Scenario: Both updates commit with the choice

- **GIVEN** a confirmation with alternatives
- **WHEN** one of the inbox writes fails
- **THEN** neither update nor any change to the appointments or history remains

#### Scenario: Duplicate choice

- **GIVEN** a choice already committed
- **WHEN** the same confirmation is submitted again
- **THEN** no extra update is created for either recipient

#### Scenario: One of twenty times is chosen

- **GIVEN** twenty valid proposed visit times for one request, owner and shelter
- **WHEN** the recipient confirms the second time
- **THEN** exactly one appointment is Confirmed, nineteen are Cancelled and none remains pending
- **AND** the owner and the shelter each receive exactly one summary of at most 500 characters that identifies the confirmed time and states that nineteen other appointments were cancelled, with a pointer to the appointment history
- **AND** submitting the same confirmation again creates no further notification
