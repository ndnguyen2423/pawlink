## MODIFIED Requirements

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
