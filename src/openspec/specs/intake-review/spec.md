# intake-review Specification

## Purpose

Lets Staff decide on an intake request and lets the User answer questions or withdraw, keeping the request status separate from appointments and from the pet record (UC21, UC10, UC25, BR01, BR06, BR07, BR12, BR13, AC12).

## Requirements

### Requirement: Reviewing an intake request

The system SHALL let authorised Staff of the request's shelter move an intake request only along the approved transitions: Submitted to Under Review or Closed; Under Review to Needs Information, Accepted for Handover, Declined or Closed; Needs Information to Closed; Accepted for Handover to Closed. Declined and Closed SHALL require a reason. Each change SHALL be saved with actor, time and reason in the request history and SHALL notify the User. Accepted for Handover SHALL allow scheduling an Intake Handover but SHALL NOT create a pet record or a receipt. Closing a request SHALL cancel its open appointments. The status and shelter SHALL be checked again in the same transaction as the write.

#### Scenario: Accept for handover

- **GIVEN** a request Under Review
- **WHEN** Staff of its shelter accepts it
- **THEN** the status is Accepted for Handover, the User is notified and no pet record exists

#### Scenario: Decline needs a reason

- **WHEN** Staff declines without a reason
- **THEN** nothing changes and the reason field is requested

#### Scenario: Decline or close with a reason

- **WHEN** Staff declines an Under Review request or closes an Accepted one with a reason
- **THEN** the status becomes Declined or Closed with that reason, open appointments of a closed request are Cancelled, the User is notified and no pet record exists

#### Scenario: Not an approved transition

- **WHEN** Staff tries to accept a Submitted request, reopen a terminal one, or go from Submitted to Received
- **THEN** the action is refused and the request is unchanged

#### Scenario: Stale screen or concurrent withdrawal

- **GIVEN** the User withdrew while Staff had the old page open
- **WHEN** Staff submits the old decision
- **THEN** it is refused, the saved status Withdrawn stays and Staff can refresh to see it

#### Scenario: Wrong shelter

- **WHEN** Staff of another shelter tries any decision
- **THEN** the result is identical to a missing request and nothing is written

### Requirement: Asking for and supplying information

The system SHALL let Staff of the shelter ask a question on an Under Review request, saving Needs Information and the question and notifying the User. The owner SHALL be able to answer only while the request is Needs Information; the answer SHALL be saved on the same request, return it to Under Review and notify the shelter. An empty or oversized answer SHALL change nothing and keep what was typed. A repeated answer SHALL NOT create a second answer or notification.

#### Scenario: Question and answer

- **GIVEN** an Under Review request
- **WHEN** Staff asks a question and the owner answers it
- **THEN** the request goes Needs Information, then Under Review, the question and answer are on its history, and each party is notified once

#### Scenario: Answer at the wrong time

- **WHEN** the owner answers a request that is not Needs Information, or someone else answers
- **THEN** the answer is refused and nothing is stored

#### Scenario: Repeated answer

- **WHEN** the same answer is submitted twice
- **THEN** one answer and one notification exist

### Requirement: Withdrawing before receipt

The system SHALL let the owner withdraw a request that is Submitted, Under Review, Needs Information or Accepted for Handover after confirming, with an optional reason. Withdrawal SHALL save Withdrawn, cancel open appointments, notify the shelter and SHALL NOT create a pet record. A request that is Received, Declined, Closed or already Withdrawn SHALL refuse it.

#### Scenario: Withdraw while Needs Information

- **WHEN** the owner withdraws a Needs Information request
- **THEN** it is Withdrawn and its pending question is no longer answerable

#### Scenario: Wrong stage

- **WHEN** the owner tries to withdraw a Received or Declined request
- **THEN** it is refused and the latest status is shown to the owner only
