# shelter-management Specification

## Purpose

Guests can reach a shelter from an eligible pet, find its public contacts and read the applicable guidance. Staff maintain their own shelter's profile and publish separate adoption and intake policies while earlier submissions retain their original terms.

## Requirements

### Requirement: Public shelter information and scoped editing
The system SHALL display only public shelter information to guests and SHALL validate staff scope, input and revision before updating a profile with audit data.

#### Scenario: Pet to shelter
- **GIVEN** an eligible pet
- **WHEN** a guest follows its shelter link
- **THEN** the page shows the correct shelter, available public contact and location, current policies by topic and available entry points
- **AND** a missing policy offers contact guidance and a missing shelter offers neutral navigation back

#### Scenario: Authorised change
- **GIVEN** staff assigned to the shelter
- **WHEN** they save valid public details
- **THEN** a fresh public read reflects the update and the private audit identifies the actor and time

#### Scenario: Rejected writes
- **GIVEN** a guest, a user, another shelter's staff, invalid fields or an outdated revision
- **WHEN** an update is submitted directly
- **THEN** no data changes and only authorised staff receive correction or reload guidance

### Requirement: Independent policy publication
The system SHALL publish immutable versions scoped by shelter and topic and SHALL preserve the policy applicable to an existing submission.

#### Scenario: Two topics and concurrent publication
- **GIVEN** a current adoption version A
- **WHEN** staff publish intake guidance and two staff attempt to supersede A
- **THEN** intake remains independent and only one adoption version B replaces A
- **AND** unauthorised or invalid publications cannot replace either policy

#### Scenario: Review the new policy
- **GIVEN** a submitted application under A and another applicant reading A
- **WHEN** staff publish B before the second applicant submits
- **THEN** the first application still shows A and the second applicant must review and acknowledge B before submission
- **AND** the new application records B while intake requests retain their own applicable intake version
