## ADDED Requirements

### Requirement: Group a confirmation and its automatic cancellations

When confirmation cancels one or more alternatives under D9-A, the system SHALL create one combined in-app update for the request owner and one for the owning shelter workspace within the same business transaction. Each update SHALL identify the confirmed time and the discarded alternatives. These two updates SHALL cover the proposer notification and all automatic cancellations without additional alerts. Each recipient SHALL have access only to their own scope.

#### Scenario: One result per party

- **GIVEN** three proposed visit times A, B and C for one owner and shelter
- **WHEN** the recipient confirms B and A and C are automatically cancelled
- **THEN** the owner and shelter each receive one summary identifying B and the cancelled alternatives
- **AND** no separate confirmation or cancellation alert is added for that choice

#### Scenario: No private details cross a boundary

- **GIVEN** a combined update for one owner and shelter
- **WHEN** another user or a staff member outside that shelter opens the inbox or follows the link
- **THEN** the event and its appointment details are not disclosed

#### Scenario: Both updates commit with the choice

- **GIVEN** a confirmation with alternatives
- **WHEN** one of the inbox writes fails
- **THEN** neither update nor any change to the appointments or history remains

#### Scenario: Duplicate choice

- **GIVEN** a choice already committed
- **WHEN** the same confirmation is submitted again
- **THEN** no extra update is created for either recipient
