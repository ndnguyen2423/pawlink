# shelter-pet-management Specification

## Purpose

Define how shelter staff maintain internal records (UC18) and publish or hide listings independently (UC19). Protect the single intake record, hold lifecycle and eligibility rule across public discovery and matching.

## Requirements

### Requirement: Staff manage internal pet records (PAW-67)
The system SHALL restrict reads and writes to authorised shelter staff and persist validated attributes and photos independently of both status fields.

#### Scenario: Creation and receipt
- **GIVEN** staff of shelter A
- **WHEN** they create a record or open one from a received intake
- **THEN** a new record starts Draft and Not Ready and a receipt opens its existing ID without copying it
- **AND** saving attributes and photos persists after reload without publishing or changing availability

#### Scenario: Invalid, stale or unauthorised edit
- **GIVEN** an existing record
- **WHEN** staff submit invalid fields or an old version
- **THEN** the previous record survives and staff see corrections or a reload action
- **AND** guests, ordinary users and other shelters cannot retrieve or mutate the internal record or its private photos

#### Scenario: Hold protection
- **GIVEN** an On Hold or Adopted animal
- **WHEN** staff edit details or attempt to mark it Available
- **THEN** the protected state survives
- **AND** only an explicit reasoned On Hold to Not Ready action invokes the existing transactional closure and records the change

### Requirement: Staff control publication independently (PAW-68)
The system SHALL validate current shelter, version and required fields before saving a publication state and SHALL expose a pet publicly only while Published and Available.

#### Scenario: Publish and withdraw visibility
- **GIVEN** a valid pet of the acting shelter
- **WHEN** staff publish it and later hide it, return it to Draft or a reservation places it On Hold
- **THEN** only the Published and Available combination is visible in search, filters, public detail, API, uploaded photos and eligible matching candidates
- **AND** old public links reveal no excluded pet and private requests remain intact

#### Scenario: Reject a listing action
- **GIVEN** an unauthorised actor, missing required fields, an invalid target or a stale form
- **WHEN** publication is requested
- **THEN** the previous state remains intact without exposing another shelter's record

### Requirement: Intake privacy at publication

UC23 SHALL retain intake free text on the private request and create one linked draft without prefilling public name or description. UC19 SHALL require a staff-authored public name.

#### Scenario: Received animal

- **GIVEN** an intake containing a private name and description
- **WHEN** staff confirm receipt and mark the pet available
- **THEN** publication is rejected until staff save a valid public name
- **AND** after publication only the edited data appear in detail, search, API and matching candidates

#### Scenario: Earlier copies

- **GIVEN** an intake-linked record with copied fields or photo labels
- **WHEN** the privacy migration runs
- **THEN** inherited values cannot be exposed through later publication
- **AND** the original intake, pet link, availability and unrelated edits survive

### Requirement: Non-destructive intake copy review

For Owner Surrender and Found Animal the system SHALL keep the request private and inspect earlier copies without bulk changes to records, statuses or photos.

#### Scenario: Inspect and edit an earlier copy

- **GIVEN** a previously copied name or description on a draft or listing
- **WHEN** the migration runs and the records are inspected
- **THEN** stored values and states remain unchanged and the report contains no private text
- **AND** publication and public access remain blocked until an authorised staff member saves public copy individually
- **AND** the edit preserves the original request, pet link, listing and availability

#### Scenario: Old photo label

- **GIVEN** an intake-linked pet with an old photo label derived from a private name
- **WHEN** the reviewed pet is visible
- **THEN** public photo labels use only its public name
