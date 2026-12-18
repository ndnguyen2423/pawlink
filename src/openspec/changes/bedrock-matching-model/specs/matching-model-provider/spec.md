## ADDED Requirements

### Requirement: The provider is chosen by server configuration

The system SHALL select the model provider for matching once, from server configuration, with `local` as the default. A request, a cookie, a header or any client input SHALL NOT select or change the provider. The system SHALL NOT fall back from one provider to the other automatically.

#### Scenario: Default provider
- **GIVEN** no provider configuration
- **WHEN** a signed-in User requests a match
- **THEN** the local model is used and the behavior is the same as before this change

#### Scenario: Client cannot choose
- **WHEN** a request carries a field or header naming a provider
- **THEN** it is ignored and the configured provider is used

#### Scenario: Provider is down
- **GIVEN** `bedrock` is configured and the service does not answer
- **WHEN** a signed-in User requests a match
- **THEN** the user sees the existing unavailable outcome and the local model is not called

### Requirement: The hosted provider receives the same minimal payload

The system SHALL send a hosted provider only what it sends the local model: the canonical phrases extracted from the User's screened matching text, and the groups of recorded pet facts needed for the explanation. The system SHALL NOT send cookies, credentials, the account profile, contact details, raw pet descriptions or anything the private-data screening rejected. The system SHALL NOT log or store the prompt or the answer.

#### Scenario: Private data is still screened first
- **GIVEN** matching text that contains an email address or a phone number
- **WHEN** the User submits it
- **THEN** the request is refused as private before any provider is called

#### Scenario: Payload content
- **WHEN** the extraction and the explanation are sent to the hosted provider
- **THEN** each payload contains only the phrases and the recorded fact groups, and nothing about the User's account

### Requirement: Credentials stay on the server

The system SHALL obtain the credentials for the hosted provider only from the server's own environment or role and SHALL NOT place them in the repository, a test fixture, a client bundle, a log line or an error message shown to the User. The model identifier and the region SHALL be configuration.

#### Scenario: Missing credentials
- **GIVEN** `bedrock` is configured but the server has no credentials
- **WHEN** a User requests a match
- **THEN** the existing unavailable outcome is shown, no secret or provider detail is shown, and the failure is logged without the prompt

### Requirement: Failures and invalid answers are handled as before

The system SHALL treat a timeout (the existing 20 second deadline), a provider error, a refusal, a truncated answer or an answer that does not match the required schema as a failure of the model, and SHALL return the same outcome as for the local model. The model's answer SHALL be validated by the same rules before it is used, and the model SHALL NOT make an adoption decision.

#### Scenario: Invalid output
- **WHEN** the hosted provider returns a label outside the allowed set or a malformed answer
- **THEN** the answer is rejected, the User sees the existing clarify or unavailable outcome, and no ranking uses it

#### Scenario: Timeout on the first call
- **WHEN** the hosted provider does not answer the first call within the deadline
- **THEN** the request is cancelled and the User sees the existing unavailable (`fallback`) outcome

#### Scenario: Timeout after the pet list changed
- **WHEN** the first explanation finishes at second 19, the shortlist then changes, and the second explanation call cannot finish inside the remaining second
- **THEN** that call is cancelled by the shared deadline and the User sees the existing `changed` outcome, not `fallback`

#### Scenario: No automatic switch to the local model
- **WHEN** the hosted provider fails or times out
- **THEN** the local model is not called
