## ADDED Requirements

### Requirement: Accurate withdrawal and shelter guidance

Public guidance SHALL restrict withdrawal to the owner's active adoption applications, including those approved for handover. Shelter links SHALL preserve the selected shelter and section.

#### Scenario: Read the withdrawal answer

- **WHEN** a reader opens the withdrawal answer
- **THEN** it distinguishes active applications from terminal ones and includes approval for handover

#### Scenario: Follow a shelter link with the keyboard

- **WHEN** a visitor presses Enter on a shelter link
- **THEN** the matching adoption, intake or contact section opens for that shelter when available
- **AND** without shelter pages the FAQ retains its policy and contact fallback
- **AND** browser Back returns to the initiating FAQ topic
