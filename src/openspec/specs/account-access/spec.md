# account-access Specification

## Purpose

Lets people create a User account, sign in and out, and guarantees that every protected operation is authorized on the server from the real session, never from what a form or link claims (UC01-UC03, BR01, NFR-01, NFR-05).

## Requirements

### Requirement: Registration creates only a User account
The system SHALL let a guest register with an email address, a password, and a display name, and SHALL create exactly one account with the User role. The system SHALL validate required fields and email format on the server, SHALL treat the email as unique ignoring letter case, and SHALL NOT create an account when validation fails or the email is already registered. A registration request that supplies a role, a shelter, or any staff attribute SHALL be rejected.

#### Scenario: Successful registration
- **GIVEN** a signed-out guest and an unused email
- **WHEN** the guest submits valid details
- **THEN** one User account exists and the guest is offered sign-in

#### Scenario: Missing or invalid fields
- **WHEN** a field is empty, the email is malformed, or the password is shorter than the minimum length
- **THEN** no account is created and the form marks each field that needs correction, keeping the entered values except the password

#### Scenario: Email already registered
- **GIVEN** an account with the same email in any letter case
- **WHEN** a guest submits the registration
- **THEN** no duplicate account is created and the guest is told the account exists and offered sign-in

#### Scenario: Staff role is not registrable
- **WHEN** a registration request includes a role or shelter field
- **THEN** the request is rejected and no account is created

### Requirement: Passwords are stored only as salted hashes
The system SHALL store passwords only as salted, slow hashes, SHALL compare them in constant time, SHALL NOT log passwords, session tokens, or hashes, and SHALL NOT keep credentials in source control.

#### Scenario: Stored password is not recoverable
- **WHEN** an account is created
- **THEN** the stored value differs from the password and a second account with the same password has a different stored value

#### Scenario: Logs carry no secrets
- **WHEN** registration and sign-in requests, successful or failed, are processed
- **THEN** no log line contains the password, the session token, or the stored hash

### Requirement: Sign-in creates a server-side session
The system SHALL verify the credentials and account status, SHALL create a session record, and SHALL send the browser only an opaque token in a cookie that is HttpOnly, SameSite=Lax, scoped to the site, and marked Secure when the site is served over HTTPS. The system SHALL store only a hash of the token. A failed sign-in SHALL create no session and SHALL show the same generic message for an unknown email and a wrong password.

#### Scenario: Successful sign-in as User
- **GIVEN** a registered User
- **WHEN** the User signs in with correct credentials
- **THEN** a session exists, the cookie is HttpOnly, and the User reaches their dashboard

#### Scenario: Generic failure
- **WHEN** the email is unknown or the password is wrong
- **THEN** no session is created and the error text is identical in both cases

#### Scenario: Session expires
- **GIVEN** a session past its expiry
- **WHEN** the browser sends the cookie to a protected page or action
- **THEN** access is denied as if signed out and the actor is asked to sign in again

### Requirement: Staff access comes from a provisioned shelter membership
The system SHALL give Shelter Staff access to a workspace only through an active membership that links the staff account to specific shelters, SHALL resolve that scope from the database on every request, and SHALL withhold the workspace and return no shelter data when no active membership exists. Staff accounts and memberships SHALL be created by provisioning (seed data or an operator script), not by registration.

#### Scenario: Staff reaches their shelter workspace
- **GIVEN** a Staff account with an active membership in shelter S1
- **WHEN** the Staff signs in
- **THEN** the session routes to the S1 workspace

#### Scenario: Staff without membership
- **GIVEN** a Staff account whose membership was revoked
- **WHEN** the Staff signs in or uses an existing session
- **THEN** the workspace is withheld and no shelter data is returned

#### Scenario: Membership revoked during a session
- **GIVEN** a signed-in Staff whose membership is then revoked
- **WHEN** the Staff requests any shelter page, action, or notification link
- **THEN** the request is denied without exposing the record

### Requirement: Sign-out ends the session
The system SHALL invalidate the session record and clear the cookie on sign-out, and SHALL close access immediately for the old token. An already expired session SHALL still clear the stale cookie.

#### Scenario: Sign out
- **GIVEN** a signed-in actor
- **WHEN** the actor signs out
- **THEN** the old token cannot access any protected resource and the public site stays available

#### Scenario: Already expired session
- **WHEN** an actor signs out with an expired session
- **THEN** the stale cookie is cleared and access stays closed

### Requirement: Every protected operation is authorized on the server
The system SHALL resolve the acting user, role, and shelter scope from the session on the server for every protected page, action, and API, and SHALL NOT trust a role, user id, or shelter id supplied by the client. A User SHALL reach only their own records. Staff SHALL reach only records of shelters in their active memberships. A request that fails authorization SHALL return a response that does not reveal whether the target record exists.

#### Scenario: Guest is rejected
- **WHEN** a guest calls any protected page or action
- **THEN** the system asks them to sign in and returns no private data

#### Scenario: Another user's record
- **GIVEN** U1 owns a request
- **WHEN** U2 opens its link, calls its API, or submits a write to it
- **THEN** the response is identical to the response for a record that does not exist, and nothing is changed

#### Scenario: Another shelter's record
- **GIVEN** a request belonging to shelter S1
- **WHEN** a Staff of shelter S2 reads or writes it
- **THEN** access is denied exactly as for a missing record

#### Scenario: Client-supplied scope is ignored
- **WHEN** a request body or query includes a different user id, role, or shelter id
- **THEN** the system uses the session's identity and scope and ignores the supplied values

### Requirement: Return to the intended page after sign-in
The system SHALL accept a post-sign-in destination only as a same-origin relative path, and SHALL re-check the eligibility of the target (for example that a pet is still open to applications) when the actor arrives there.

#### Scenario: Guest applies, signs in, and returns
- **GIVEN** a guest who selected Apply on an eligible pet
- **WHEN** the guest signs in
- **THEN** the actor returns to the application entry for that pet with eligibility re-checked

#### Scenario: Pet lost eligibility while signing in
- **GIVEN** the pet stopped being Published and Available during sign-in
- **WHEN** the actor returns
- **THEN** the neutral unavailable page is shown and no application can be written

#### Scenario: External destination
- **WHEN** the destination is an absolute URL or a protocol-relative URL
- **THEN** the system ignores it and goes to the default page
