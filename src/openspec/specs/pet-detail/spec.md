# pet-detail Specification

## Purpose

Lets any visitor read the public, recorded details of an eligible pet and reach the shelter and application entry point (UC05), while revealing nothing about pets that are not publicly eligible.

## Requirements

### Requirement: Eligibility checked on every access
The system SHALL check, at request time, that the requested pet's listing is `Published` and its availability is `Available` before returning any pet data, whether the request comes from a catalogue card, a direct URL, or the detail API.

#### Scenario: Open from catalogue
- **GIVEN** an eligible pet
- **WHEN** an actor opens its card
- **THEN** the system shows the pet detail page

#### Scenario: Open by direct link
- **GIVEN** an eligible pet and a visitor who is not signed in
- **WHEN** the visitor opens the pet's direct URL
- **THEN** the system shows the pet detail page

#### Scenario: Eligibility rechecked
- **GIVEN** a pet that was eligible when its link was shared
- **WHEN** the pet becomes On Hold or Adopted and the link is opened
- **THEN** the system shows the neutral unavailable page

### Requirement: Public details shown
The pet detail page SHALL show the recorded public facts of the pet: name, species, breed when recorded, age group, size, sex when recorded, description, recorded traits, photos where available, and the managing shelter's name with links to the shelter profile and published policies.

#### Scenario: Full profile
- **GIVEN** an eligible pet with all public facts recorded
- **WHEN** an actor opens the detail page
- **THEN** every recorded public fact, the photos, and the shelter and policy links are shown

#### Scenario: No photo
- **GIVEN** an eligible pet with no photo
- **WHEN** an actor opens the detail page
- **THEN** a placeholder is shown and the rest of the profile is unaffected

### Requirement: Unknown information is labelled
The system SHALL label any missing recorded attribute as unknown (shown as "Chưa rõ" in the Vietnamese UI) and SHALL NOT invent, infer, or estimate a value. The rest of the profile SHALL remain visible.

#### Scenario: Missing age (UC05-A2)
- **GIVEN** an eligible pet with no recorded age
- **WHEN** an actor opens the detail page
- **THEN** the age is shown as unknown ("Chưa rõ") and all other recorded facts are displayed

### Requirement: Neutral unavailable response
For a pet that does not exist, has an old or malformed identifier, or is not eligible, the system SHALL return the same neutral unavailable response. The response SHALL NOT reveal whether the pet exists, its status, why it is unavailable, or any pet data, in both the page and the API.

#### Scenario: Ineligible listing (UC05-A1)
- **GIVEN** pets that are On Hold, Not Ready, Adopted, Draft, or Hidden
- **WHEN** an actor opens each pet's URL
- **THEN** each response is the neutral unavailable page with a way back to Discover
- **AND** the page content is identical for every one of these pets

#### Scenario: Missing pet looks the same
- **WHEN** an actor opens a URL for a pet identifier that does not exist or is malformed
- **THEN** the response is identical to the ineligible-pet response, including the HTTP status

#### Scenario: API does not leak
- **WHEN** a client calls the detail API for an ineligible pet
- **THEN** the body contains no pet fields and no status or reason text

### Requirement: Apply entry point
The detail page SHALL offer an Apply action. A signed-in user SHALL be taken to the adoption application entry for that pet. A guest SHALL be prompted to sign in, and after signing in SHALL return to the pet with eligibility checked again before the application entry opens.

#### Scenario: Signed-in user applies
- **GIVEN** a signed-in user on an eligible pet's page
- **WHEN** the user selects Apply
- **THEN** the system opens the application entry for that pet

#### Scenario: Guest selects Apply (UC05-A3)
- **GIVEN** a guest on an eligible pet's page
- **WHEN** the guest selects Apply
- **THEN** the system prompts the guest to sign in and remembers the pet to return to

#### Scenario: Pet became ineligible during sign-in
- **GIVEN** a guest who selected Apply and then signed in
- **WHEN** the pet is no longer eligible
- **THEN** the system shows the neutral unavailable page instead of the application entry

### Requirement: Read-only and failure behavior
Viewing a pet SHALL NOT change any business record. If the detail cannot be read, the system SHALL show a recoverable error with a retry action and SHALL NOT show stale pet data.

#### Scenario: Read failure
- **GIVEN** the database is unavailable
- **WHEN** an actor opens a pet detail page
- **THEN** an error state with retry and a back-to-Discover action is shown
- **AND** the system does not report the pet as unavailable

### Requirement: Consistent photo visibility

Public detail SHALL use one database snapshot for eligibility, pet data and ordered photo metadata. Photo byte access SHALL independently check current eligibility.

#### Scenario: Withdrawal during a detail read

- **GIVEN** a published available pet
- **WHEN** it becomes hidden or held and receives a new private photo during a detail read
- **THEN** the response contains no metadata from that private photo
- **AND** new public reads of the pet and photo are denied

#### Scenario: Normal detail

- **GIVEN** a visible pet
- **WHEN** detail is read
- **THEN** photos follow position and ID order, the first is the cover and no photos means an empty list
