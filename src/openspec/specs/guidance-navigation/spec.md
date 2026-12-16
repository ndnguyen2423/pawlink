# guidance-navigation Specification

## Purpose
Help readers find prepared answers and the appropriate shelter or request page while preserving role and ownership boundaries.

## Requirements
### Requirement: Read curated help

PawLink SHALL offer public adoption, intake, policy and contact topics, including appointment and handover guidance, without changing any request.

#### Scenario: Find guidance

- **WHEN** a guest chooses a topic and expands a question using the keyboard
- **THEN** the answer offers relevant next steps and a return path to the index
- **AND** shelter links use the chosen shelter's public information where available

#### Scenario: No answer available

- **WHEN** the topic is unknown or an answer is unavailable
- **THEN** the reader can return to the topic index or choose public contact guidance

### Requirement: Role navigation

Navigation SHALL expose implemented journeys according to the server-resolved session.

#### Scenario: Guest, user and staff menus

- **WHEN** visitors open the home page or shared navigation
- **THEN** guests can reach authentication, users can reach their own requests and staff can reach their authorized workspace
- **AND** protected destinations enforce their existing checks even through direct URLs
- **AND** optional pages without an implementation have no live links
