## Purpose
Allow a signed-in User to manage their display name without exposing another person's profile.

## ADDED Requirements
### Requirement: The active User owns every profile operation
The system SHALL derive identity from the server session and SHALL refuse guests, staff and attempts to target another account.

#### Scenario: Direct access
- **GIVEN** a guest, Staff or a client-supplied recipient ID
- **WHEN** a profile read or update is attempted
- **THEN** no other account data is disclosed or changed

### Requirement: Persist only a valid display name
The system SHALL update only the active User's display name and keep submitted request snapshots intact.

#### Scenario: Successful edit
- **GIVEN** two Users and a previously submitted application
- **WHEN** one saves a valid name and signs in again
- **THEN** only that User sees the change and the application snapshot is unchanged

#### Scenario: Invalid edit
- **GIVEN** an empty, malformed or overlong name or a protected field
- **WHEN** a change is submitted
- **THEN** the system reports an error and retains all stored values
