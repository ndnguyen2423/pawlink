# pet-discovery Specification

## Purpose

Lets any visitor browse, search, and filter the public catalogue of pets that are currently open for adoption (UC04). It defines the visibility gate that every public pet query must apply.

## Requirements

### Requirement: Public catalogue is open to guests
The system SHALL let a guest or a signed-in user open the Discover catalogue without signing in. Viewing the catalogue SHALL NOT create or change any business record.

#### Scenario: Guest opens Discover
- **GIVEN** a visitor who is not signed in
- **WHEN** the visitor opens the Discover page
- **THEN** the system shows the catalogue of eligible pets and the search and filter controls

#### Scenario: Browsing changes nothing
- **WHEN** an actor browses, searches, or filters the catalogue
- **THEN** no pet, listing, application, or user record is created or modified

### Requirement: Visibility gate applied before search and filters
The system SHALL return a pet from any public catalogue query only when its listing is `Published` and its availability is `Available`. The system SHALL apply this condition in the data query before keywords or filters are evaluated, so no combination of keyword, filter, sort, or page can surface another pet.

#### Scenario: Only eligible pets are listed
- **GIVEN** pets whose states are Published+Available, Published+On Hold, Published+Not Ready, Published+Adopted, Draft+Available, and Hidden+Available
- **WHEN** an actor opens the catalogue with no filters
- **THEN** only the Published+Available pets are listed

#### Scenario: Filters cannot widen the gate
- **GIVEN** an On Hold pet that matches the typed keyword and all selected filters
- **WHEN** an actor searches with that keyword and those filters
- **THEN** the On Hold pet is not in the results

#### Scenario: Direct API call obeys the same gate
- **WHEN** a client calls the public catalogue endpoint directly with any parameters, including a pet availability or listing parameter
- **THEN** the response contains only Published+Available pets and the parameter does not change which states are eligible

#### Scenario: Result counts and facets do not leak
- **GIVEN** ineligible pets exist
- **WHEN** the catalogue shows total counts or filter option counts
- **THEN** those numbers are computed from eligible pets only

### Requirement: Keyword search
The system SHALL let an actor enter a keyword and SHALL return eligible pets whose recorded name, breed, or description contains the keyword, ignoring letter case and surrounding whitespace. The system SHALL treat the keyword as plain text, not as query syntax.

#### Scenario: Keyword matches name
- **GIVEN** an eligible pet named "Mochi"
- **WHEN** an actor searches for "moch"
- **THEN** "Mochi" is in the results

#### Scenario: Keyword is treated as literal text
- **WHEN** an actor searches for `%` or `'; DROP TABLE pets; --`
- **THEN** the system returns only pets whose recorded text literally contains that string (normally none) and the data is unchanged

#### Scenario: Overlong keyword is rejected
- **WHEN** a client submits a keyword longer than 100 characters
- **THEN** the system responds with a validation error and does not run the search

### Requirement: Species, age, and size filters
The system SHALL let an actor filter eligible pets by species, age group, and size, individually or combined. Combined filters SHALL narrow results (logical AND); selecting several values of one filter SHALL widen that filter (logical OR). A pet whose age or size is not recorded SHALL NOT match a filter on that attribute, and SHALL still appear when that filter is not selected.

#### Scenario: Single filter
- **GIVEN** eligible dogs and cats
- **WHEN** an actor filters by species Dog
- **THEN** only eligible dogs are listed

#### Scenario: Combined filters narrow
- **WHEN** an actor filters by species Dog and size Small
- **THEN** only eligible small dogs are listed

#### Scenario: Unknown attribute is not matched
- **GIVEN** an eligible pet with no recorded size
- **WHEN** an actor filters by size Small
- **THEN** that pet is not listed
- **AND** it is listed again when the size filter is cleared

#### Scenario: Invalid filter value is rejected
- **WHEN** a client submits a species, age group, or size value outside the supported set
- **THEN** the system responds with a validation error and returns no pets

### Requirement: Stable ordering and paging
The system SHALL return results in a deterministic order (most recently published first, ties broken by a stable identifier) and SHALL page results so that no page exceeds 24 pets. A page number beyond the last page SHALL return an empty page, not an error.

#### Scenario: Repeated query returns same order
- **WHEN** an actor runs the same query twice with no data change
- **THEN** both responses list the same pets in the same order

#### Scenario: Page beyond the end
- **WHEN** an actor requests a page past the last page
- **THEN** the response has no pets and the page controls offer a way back to the first page

### Requirement: Empty state
The system SHALL show an empty state when no eligible pet matches the query, offering to reset filters or broaden the search. The empty state SHALL NOT mention pets that exist but are ineligible.

#### Scenario: No results (UC04-A1)
- **WHEN** an actor searches with criteria that match no eligible pet
- **THEN** the system shows the empty state with a reset action
- **AND** the reset action restores the unfiltered catalogue

### Requirement: Pets that lose eligibility disappear
The system SHALL evaluate eligibility at query time, so a pet that becomes On Hold, Not Ready, Adopted, Draft, or Hidden is absent from the next catalogue response.

#### Scenario: Pet put on hold (UC04-A2)
- **GIVEN** a pet shown in a catalogue page
- **WHEN** the pet becomes On Hold and the actor refreshes or runs a new query
- **THEN** the pet is no longer listed

#### Scenario: Stale card opens neutral page
- **GIVEN** an actor still holds a card for a pet that has since become ineligible
- **WHEN** the actor opens that card
- **THEN** the system shows the neutral unavailable page defined by `pet-detail`

### Requirement: Failure handling
The system SHALL show a recoverable error state with a retry action when the catalogue cannot be read, and SHALL NOT show partial or stale results as if they were current.

#### Scenario: Read failure
- **GIVEN** the database is unavailable
- **WHEN** an actor opens or filters the catalogue
- **THEN** the system shows an error state with retry and a return-home action
- **AND** the API responds with a generic server error that exposes no internal detail

### Requirement: Catalogue cards show only public facts
Each catalogue card SHALL show only facts that belong to the public listing (name, species, age group, size, a primary photo or placeholder, shelter name). The system SHALL NOT include internal notes, applicant data, hold or waitlist information, or internal status values in catalogue responses.

#### Scenario: Response shape
- **WHEN** a client reads the catalogue endpoint
- **THEN** each pet object contains only public listing fields
