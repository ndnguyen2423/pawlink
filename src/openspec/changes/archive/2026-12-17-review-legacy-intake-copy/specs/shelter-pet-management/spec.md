## ADDED Requirements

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
