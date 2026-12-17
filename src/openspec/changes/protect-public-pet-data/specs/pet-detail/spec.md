## ADDED Requirements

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
