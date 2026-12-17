# adoption-submission Specification

## Purpose

Lets a signed-in User apply for an adoptable pet, see the status and history of their own requests, answer a shelter's request for information, and withdraw at any stage (UC08-UC11, BR03, BR05, BR12, BR13, AC03, AC04, AC06).

## Requirements

### Requirement: Submitting an application
The system SHALL let a signed-in User submit one adoption application for a pet that is Published and Available. The submission SHALL contain contact details (name, phone, address), housing details, experience and care ability, and an acknowledgement of the shelter policy. The system SHALL re-check on the server, at the moment of writing, the session, the required fields, the pet's eligibility, and that the User has no non-terminal application for the same pet, and SHALL save the application as Submitted linked to the User, the pet, and the pet's shelter. Submitting SHALL NOT change the pet's availability or any other application.

#### Scenario: Valid submission
- **GIVEN** a signed-in User and an eligible pet
- **WHEN** the User submits all required groups and acknowledges the policy
- **THEN** one Submitted application exists for that User, pet, and shelter, and the pet stays Available

#### Scenario: Guest cannot submit
- **WHEN** a guest sends a submission
- **THEN** nothing is created and the guest is asked to sign in

#### Scenario: Two users apply
- **GIVEN** U1 and U2 each with a valid form for pet P
- **WHEN** both submit
- **THEN** two separate Submitted applications exist and P is still Available with no holder

#### Scenario: Pet lost eligibility
- **GIVEN** the form was opened while P was eligible
- **WHEN** P is no longer Published and Available at the time of writing
- **THEN** no application is created and the User is returned to the catalogue or to their own private request

#### Scenario: Duplicate active application
- **GIVEN** U1 already has a non-terminal application for P
- **WHEN** U1 submits again, including by a double click or a concurrent request
- **THEN** no second application is created and U1 is offered a link to their existing application

#### Scenario: Missing group or acknowledgement
- **WHEN** a required group is empty, or the policy acknowledgement is missing
- **THEN** no application is created, each missing field is named, and the entered values are kept

### Requirement: Policy snapshot is stored with the application
The system SHALL store, with each application, the shelter policy text that was current when the User acknowledged it, together with the policy version and the acknowledgement time. Later changes to the shelter policy SHALL NOT alter an earlier application's stored policy, and new applications SHALL take the policy current at their submission.

#### Scenario: Policy changes between two applications
- **GIVEN** U1 applied while the policy was version A
- **WHEN** the shelter publishes version B and U2 applies
- **THEN** Staff reading U1's application see version A and reading U2's see version B

### Requirement: Tracking personal requests
The system SHALL let a signed-in User list and open only their own adoption requests, showing the current status, the history of changes, the next possible actions, and linked appointments. A request SHALL remain visible to its owner after its pet stops being publicly eligible, without a public pet link.

#### Scenario: My requests
- **GIVEN** a User with two applications
- **WHEN** the User opens My Requests
- **THEN** exactly those two are listed with status and history

#### Scenario: No requests
- **WHEN** a User with none opens My Requests
- **THEN** an empty state links to discovery

#### Scenario: Pet no longer public
- **GIVEN** the pet is On Hold
- **WHEN** its applicant opens their request
- **THEN** the private request and status are shown and no public pet link is offered

#### Scenario: Someone else's request or an invalid link
- **WHEN** a User opens another user's request or an unknown id
- **THEN** access is denied identically and no data is revealed

### Requirement: Supplying requested information
The system SHALL let the owner of an application in Needs Information answer on the same application. The answer SHALL name the question the owner was shown, and the system SHALL validate the answer, the ownership, the current status and that the named question is the application's current open question at write time, save the answer on that question, return the application to Under Review, and notify the shelter. The current question SHALL be the newest question asked on the application, if it is still unanswered, ordered by asking time and then id, and the page and the server SHALL use that same ordering. An older unanswered question SHALL stay in the history, marked as no longer current, and SHALL NOT receive an answer, including after the newer question has been answered. An application in any other status, or an answer for a question that is not the current one, SHALL NOT be accepted.

#### Scenario: Answer accepted
- **GIVEN** an application in Needs Information
- **WHEN** its owner submits a complete answer
- **THEN** the answer is stored on that application, the status is Under Review, and the shelter is notified

#### Scenario: Incomplete answer
- **WHEN** the answer is missing required content
- **THEN** the status is unchanged and the editable text is kept

#### Scenario: Application became waitlisted or terminal
- **GIVEN** the application is no longer in Needs Information
- **WHEN** the owner submits an answer
- **THEN** the write is refused and the latest status is shown to the owner

#### Scenario: A new question after a waitlist round
- **GIVEN** applicant A was asked Q1 and did not answer, was waitlisted when B was selected, and returned to Under Review when B withdrew
- **WHEN** Staff ask Q2 and A opens the application
- **THEN** the page shows Q2 as the open question and Q1 as no longer current, and A's answer is saved on Q2, never on Q1

#### Scenario: Answer from a stale tab
- **GIVEN** the owner has question Q1 open in two tabs, answers it in one, and Staff then ask Q2
- **WHEN** the old tab submits its answer for Q1
- **THEN** a conflict is returned and the owner is asked to reload, Q2 stays unanswered, the status stays Needs Information, and no history entry or notification is created

#### Scenario: Other accounts and concurrent answers
- **WHEN** another account answers, or the owner submits twice at once, or the owner answers while the application is being waitlisted
- **THEN** at most one answer is saved on the current question, the others are refused, and the status, history and notifications agree

### Requirement: Withdrawing an application
The system SHALL let the owner withdraw an application in any non-terminal status, including Waitlisted, Approved for Visit, and Approved for Handover, after an explicit confirmation with an optional reason. The system SHALL re-check ownership and the latest status, save Withdrawn with the actor, time, and reason, and cancel the application's Pending Confirmation and Confirmed appointments. Withdrawing an application that does not hold the pet SHALL leave the holder and the other applications untouched. Withdrawing the holder SHALL follow the release rules of `adoption-review`.

#### Scenario: Withdraw a waitlisted application
- **GIVEN** U2's application is Waitlisted and U1 is the holder
- **WHEN** U2 confirms withdrawal
- **THEN** U2's application is Withdrawn and U1 is still the holder with the pet On Hold

#### Scenario: Withdraw the holder of an eligible pet
- **GIVEN** U1 holds pet P with a Confirmed visit and U2 is Waitlisted
- **WHEN** U1 withdraws
- **THEN** U1 is Withdrawn, the visit is Cancelled, P is Available, U2 returns to Under Review, and no one is chosen automatically

#### Scenario: Keep the application
- **WHEN** the owner dismisses the confirmation
- **THEN** nothing is written

#### Scenario: Already terminal or not the owner
- **WHEN** a withdrawal targets a terminal application or one the actor does not own
- **THEN** it is rejected, showing the latest status only to the owner

#### Scenario: Repeated withdrawal
- **WHEN** the same withdrawal is submitted twice
- **THEN** the application is withdrawn once and each recipient has one notification

### Requirement: Form errors keep the work
The system SHALL show a clear label and message for each invalid field and SHALL keep the other entered values after a validation failure, so the User can correct and resubmit.

#### Scenario: One field wrong
- **WHEN** only the phone number is invalid
- **THEN** only that field is flagged and all other values remain in the form
