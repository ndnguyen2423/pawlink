## ADDED Requirements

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
