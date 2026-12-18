## ADDED Requirements

### Requirement: Only an administrator may administer accounts and shelters

The system SHALL allow the administrator area and every administrator action only for an authenticated, active account whose role is `Admin`, checked on the server for each request. A guest SHALL be sent to sign-in. A signed-in User or Staff member SHALL receive a not-found response and SHALL NOT learn that the area exists. A Staff member of a shelter SHALL NOT use an administrator action even for their own shelter.

#### Scenario: Guest
- **WHEN** a guest opens `/admin/users`
- **THEN** they are sent to sign-in and nothing is shown

#### Scenario: User or Staff
- **WHEN** a signed-in User or Staff member opens an administrator page or submits an administrator action
- **THEN** the page is not found or the action is refused, and no account or shelter changes

#### Scenario: Administrator signs in
- **WHEN** an administrator signs in
- **THEN** they land on the Users page of the administrator area

### Requirement: An administrator can see and search accounts

The system SHALL list every account with display name, email, role, status and the shelters of its active memberships, and SHALL let the administrator filter by name or email.

#### Scenario: Search
- **WHEN** the administrator searches for part of an email
- **THEN** only the matching accounts are listed

### Requirement: An administrator can disable and re-enable an account

The system SHALL let an administrator disable or re-enable a User or Staff account. Disabling SHALL end all of that account's sessions in the same transaction, and a disabled account SHALL NOT sign in or act. The system SHALL NOT let an administrator change their own status or the status of any `Admin` account.

#### Scenario: Disable
- **GIVEN** a Staff member with an open session
- **WHEN** the administrator disables the account
- **THEN** the session stops working at once and the person cannot sign in until the account is enabled

#### Scenario: Self and administrators
- **WHEN** the administrator tries to disable themselves or another administrator
- **THEN** the request is refused and nothing changes

### Requirement: An administrator can create a staff account and manage shelter access

The system SHALL let an administrator create a Staff account with an email, display name and password (8 to 128 characters) bound to one existing shelter, SHALL store only a hash of the password, and SHALL treat emails as case-insensitively unique. The system SHALL let an administrator add or revoke a Staff member's membership of a shelter; only Staff accounts can hold memberships. A revoked membership SHALL take effect on the next request.

#### Scenario: Create
- **WHEN** the administrator creates a staff account for a shelter
- **THEN** the account exists with that single active membership and can sign in

#### Scenario: Taken email, missing shelter, weak password
- **WHEN** the email already exists in any letter case, the shelter does not exist, or the password is outside 8 to 128 characters
- **THEN** nothing is created and the administrator is told why

#### Scenario: Not staff
- **WHEN** the administrator adds a User account to a shelter
- **THEN** the request is refused

#### Scenario: Role cannot be chosen
- **WHEN** the create request carries a role field or any unexpected field
- **THEN** the request is refused and no account is created

### Requirement: An administrator can list, create and rename shelters

The system SHALL list every shelter with its public contact details and staff, SHALL let an administrator create a shelter with a name of 1 to 120 characters and rename a shelter, and SHALL NOT let this change a shelter's policies, pets or public profile fields. A rename SHALL invalidate an open profile edit by a Staff member through the existing revision check.

#### Scenario: Create
- **WHEN** the administrator creates a shelter named "Trạm mới"
- **THEN** it is listed with no staff and no policy

#### Scenario: Invalid name
- **WHEN** the name is empty or longer than 120 characters
- **THEN** nothing is created and the administrator is told why
