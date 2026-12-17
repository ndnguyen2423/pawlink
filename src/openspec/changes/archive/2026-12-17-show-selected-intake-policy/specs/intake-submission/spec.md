## ADDED Requirements

### Requirement: Selected shelter intake policy

For both intake types the form SHALL offer access to the selected shelter's intake policy before submission. The server SHALL validate the destination and record its current optional version without adoption acknowledgement.

#### Scenario: Select or change destination

- **GIVEN** the user enters directly or from an accepting shelter's profile
- **WHEN** a valid shelter is selected or preselected
- **THEN** the form links to that shelter's intake section
- **AND** changing the selection immediately updates the link and validation errors preserve the selected shelter and link

#### Scenario: No published policy

- **WHEN** the selected shelter has no published intake policy
- **THEN** the form offers contact guidance and the user may still submit a valid request

#### Scenario: Submission after changing shelter

- **WHEN** the user changes from shelter A to B and submits a valid request
- **THEN** the request records B and B's current intake policy version if present
- **AND** previous submissions retain their original versions
