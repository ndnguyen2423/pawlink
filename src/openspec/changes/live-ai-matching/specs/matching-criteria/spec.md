# Matching criteria · PAW-72 (M1)

## Purpose

Let a signed-in User describe their needs in Vietnamese and obtain validated criteria for UC13 while keeping account, application and contact data private.

## ADDED Requirements

### Requirement: Server authorization for live matching

PawLink SHALL resolve the active session on every submission and permit live extraction only for the User role. It SHALL keep the public illustration clearly labelled and separate from live results.

#### Scenario: M1-01 Guest opens the preview
- **GIVEN** a guest on the home page
- **WHEN** they open the matching example
- **THEN** they see an illustration and a sign-in invitation without a provider call or live results

#### Scenario: M1-02 Direct request cannot confer access
- **GIVEN** an absent, expired or revoked session, or a Staff-only actor
- **WHEN** the caller submits a matching request including a claimed User role
- **THEN** the server denies live matching before provider use or candidate retrieval and exposes no private information

### Requirement: Minimal model input and safe evidence

PawLink SHALL limit extraction input to necessary matching text and the approved criteria vocabulary. It SHALL keep provider credentials on the server and exclude user identity, contact details, passwords, session tokens and private application information from model content, logs and evidence.

#### Scenario: M1-03 A clean request has no account context
- **GIVEN** an authenticated User with an existing application
- **WHEN** the User submits a clean matching request
- **THEN** inspection of provider traffic shows only matching content and instructions, and no account, session, application, or catalogue records in the extraction payload
- **AND** the browser receives no provider credential or raw provider response

#### Scenario: M1-04 Sensitive text typed into the request
- **GIVEN** a prompt containing a contact address, phone number, password or private application details
- **WHEN** the server checks it before transmission
- **THEN** the request is withheld and the User is asked to remove the sensitive content
- **AND** neither the original text nor secrets appear in logs, analytics or feedback URLs

### Requirement: Separate and validate constraints and preferences

The system SHALL use a live provider for real extraction, validate the returned structure and preserve the distinction between required, preferred and unverifiable conditions. It SHALL NOT silently relax a requirement, accept provider-supplied pets or fabricate missing criteria.

#### Scenario: M1-05 Live extraction with an unsupported preference
- **GIVEN** a signed-in User and the approved live configuration
- **WHEN** the User submits “Tôi cần một con mèo nhỏ và thích màu vàng.”
- **THEN** validated requirements are species Cat and size Small, and yellow is an optional colour preference whose verification is unavailable in PA4
- **AND** the User can inspect the distinction and refine the request without changing any business record

#### Scenario: M1-06 Required attribute has no evidence source
- **GIVEN** a User explicitly requires a yellow cat
- **WHEN** the service returns colour as required and no structured colour fact exists
- **THEN** PawLink preserves that requirement as unverifiable and never treats it as satisfied or optional

#### Scenario: M1-07 Insufficient information
- **GIVEN** blank input, a vague request such as “tìm bé hợp với mình”, or incompatible criteria
- **WHEN** the input is checked or the validated response requests clarification
- **THEN** PawLink asks for clarification, retains the editable input locally and does not rank pets
- **AND** blank input causes no provider call

#### Scenario: M1-08 Invalid output or unavailable service
- **GIVEN** missing configuration, a provider error, an invalid enum, unexpected keys, malformed output, or expiry of the shared 20-second budget
- **WHEN** extraction cannot yield valid criteria
- **THEN** PawLink stops waiting, suppresses the invalid output and offers manual search at `/discover` without technical details or fabricated results

### Requirement: Measured extraction quality

PawLink SHALL meet NFR-13 on a fixed set of 20 clear examples. The team SHALL assess ambiguous inputs separately and distinguish live evidence from fixtures.

#### Scenario: M1-09 Evaluate real extraction
- **GIVEN** 20 clear prompts with species, explicit requirements, preferences and relevant recorded facts labelled before execution
- **WHEN** the approved live model processes the set
- **THEN** at least 18 outputs include every explicit requirement without a contradictory addition
- **AND** the record separates live results from simulations and includes failures without replacing them with retries

### Requirement: Preserve every explicit condition across inference

PawLink SHALL compare the returned field set and constraint strength with the grounded input before querying any pets. A missing field SHALL block ranking and a demotion of an explicit requirement SHALL never widen the result set.

#### Scenario: M1-10 Missing or weakened size (PAW-98)
- **GIVEN** “Cần mèo nhỏ, thích màu vàng” with distinct source phrases for Cat, Small and yellow
- **WHEN** a syntactically valid model object omits the size classification
- **THEN** the server refuses to rank, retains the text for revision and offers manual search
- **AND** when the model instead calls Small optional, the explicit requirement overrides that label and no large or unknown-size animal can qualify

#### Scenario: M1-11 Privacy rejection leaves no raw log (PAW-98)
- **GIVEN** a synthetic request containing a fictional address and telephone number
- **WHEN** the server screens it
- **THEN** it makes zero provider calls, writes no raw application log and returns only a safe correction message

#### Scenario: M1-12 Minimized input and indirect contact details (PAW-72, PAW-98)
- **GIVEN** a fictional phone number separated by slashes or a street address without an explicit address label
- **WHEN** the user includes either in a pet request
- **THEN** the server withholds the request before inference or catalogue access and writes no raw log
- **AND** for accepted requests the extractor receives only canonical criteria and recognized cues, never the original query

#### Scenario: M1-13 Mandatory size after a preference (PAW-73, PAW-98)
- **GIVEN** “Cần mèo, thích màu vàng, cỡ nhỏ là bắt buộc” and small, large and unknown-size cats
- **WHEN** the model labels size as required or preferred
- **THEN** only the small cat qualifies, and yellow remains optional
- **AND** ambiguous or unsupported clauses require clarification before ranking

#### Scenario: M1-14 Local suffixes for mandatory and optional criteria (PAW-98)
- **GIVEN** “Cần mèo, thích màu vàng và cỡ nhỏ thì bắt buộc”, “Tôi cần mèo nhỏ, màu vàng nếu có” or “Cần mèo nhỏ, màu vàng là ưu tiên”
- **WHEN** the model classifies the supported phrases
- **THEN** only cats of verified Small size qualify and an unknown coat colour is shown as an unverified preference
- **AND** a suffix applies to its own criterion, while a cue introducing the next criterion stays with that criterion
- **AND** a closing “nhé” or “ạ” does not change the strength of the preceding criterion

#### Scenario: M1-15 Bind strength cues before discarding filler words (PAW-98)
- **GIVEN** a preference for yellow followed by a required small size, with a closing phrase such as “với mình”, “với tôi”, “cho mình nhé” or “nhé bạn”
- **WHEN** the model returns either required or preferred for size
- **THEN** only verified small cats qualify and yellow remains an optional, unknown fact when no colour is recorded
- **AND** a cue introducing another criterion applies to that criterion, while an unbound or ambiguous mandatory cue prompts clarification before inference or catalogue access
- **AND** the model receives only canonical labels and bound cues, without the closing phrase

#### Scenario: M1-16 Preserve a specific animal kind in the PAW-112 examples
- **GIVEN** an authorized User asking for “Tôi cần 1 chú chim” or “Tôi cần một chú chim”
- **WHEN** the matching input is screened
- **THEN** both phrasings identify the same bird requirement without transmitting the raw text
- **AND** a request specifically for a parrot or hamster retains that narrower requirement
- **AND** unrelated numbers, contact data and unrecognized conditions still block inference
