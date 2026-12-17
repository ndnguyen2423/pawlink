# UC13 design for review

## Context

PA4 has a static home-page example, working sessions, Discover and public pet details. A public summary lacks traits and a detail record includes unnecessary shelter data. Matching needs a smaller projection across the whole eligible set. The seed has structured species, age group, size and traits. Age and size can be null. Colour, exercise needs and suitability for an apartment are not structured facts.

## Goals / Non-Goals

**Goals** — A signed-in User can describe a need, check how it was understood and open one of up to three evidence-backed suggestions. M2 can be tested independently with fixed criteria.

**Non-goals** — No changes to catalogue eligibility, staff decisions, request lifecycles, user profiles, matching history, public preview claims or database schema. No vector database, model training, arbitrary model tools or new service.

## Decisions

**Local binding (17 December)** — Use a private loopback endpoint with no remote fallback. The model classifies explicit spans as required, preferred or unclear. A closed bilingual vocabulary grounds those spans and the server rejects ambiguous or unsupported requests. For each result the model selects the leading verified reason by index. The server renders only recorded values. PAW-74 covers empty input, ambiguity, service failure, invalid output and deadline expiry in M1-07, M1-08 and M2-08.

### 1. Keep authority inside the existing application

Propose a Vietnamese `/matching` page and a thin Server Action. Retain the labelled home preview. Pass a server-resolved actor and untrusted text to the use case. Follow the existing identity session resolution and stable Actor contract. Deny all actors except an active User. Ignore client claims about identity or candidates. A manual path to `/discover` remains usable without AI.

| Owner | Responsibility |
| --- | --- |
| `matching/domain` | Validate normalized criteria, test verified facts, score, break ties and validate evidence references. No framework or database imports. |
| `matching/application` | Authorize, enforce the request deadline and coordinate extraction, reading, ranking, explanation and the final check. |
| `matching/infrastructure` | Implement the approved model interface on the server. Keep credentials and provider details out of browser bundles and logs. |
| `pet` | Expose a stable read-only contract in its application boundary. Implement the query in pet infrastructure. Reuse the visibility rule and public query predicate. |
| App composition | Wire adapters to ports. Do not import another context's internal reader or expose a fixture switch in public requests. |

```mermaid
sequenceDiagram
    actor U as User
    participant A as PawLink server
    participant P as Pet context
    participant L as Local Qwen service
    U->>A: Submit matching text
    A->>A: Resolve session and screen input
    A->>L: Canonical labels and local cues
    L-->>A: Structured criteria or clarification
    A->>A: Validate constraints and preferences
    A->>P: Request current eligible facts
    P-->>A: Published and Available records
    A->>A: Filter, rank and select up to three
    opt No eligible candidate
        A->>P: Recheck the full pool once
        P-->>A: Current public facts
    end
    loop While candidates remain, at most two batches
        A->>L: Anonymous groups of numbered reason options
        L-->>A: One reason index per group
        A->>A: Validate explanations
        A->>P: Recheck the full eligible pool
        P-->>A: Current public facts
        A->>A: Compare the new shortlist and discard stale reasons
    end
    A-->>U: Verified results, empty state or change notice
```

The diagram follows a successful request. Stop early for denial, clarification or failure. Use a single 20-second deadline across both calls and data access. Cancel outstanding work on expiry. Do not perform unbounded retries or show stale results from a previous submission.

### 2. Minimize disclosure before extraction (M1)

The extractor receives indexed phrases assembled from fixed labels and recognized cues. The original query, unmatched words and character positions stay on the server. The server asks for clarification if it cannot account for all input. A preference ends at a clause boundary. A suffix such as “thì bắt buộc” applies to the preceding fact even after a preference. “Nếu có” and “là ưu tiên” make the preceding fact optional. Scan the gaps between recognized facts in text order, including the final gap. Bind cues before dropping filler words, so closings such as “với mình” and “nhé bạn” cannot hide a requirement. An explicit suffix replaces inherited strength in the model request. Consume each suffix once. Do not send closing words or original text. An unbound cue stops processing before inference or catalogue reads. Preserve vocabulary order for model keys. A cue immediately before another fact introduces that fact instead. Ask for clarification when a mandatory prefix conflicts with an optional suffix or when repeated facts disagree.

**Provider readiness (PAW-98)** — The demo runs Qwen3 4B Q4_K_M in llama.cpp b13368 on 127.0.0.1:18082. One inference slot, 4,096 context tokens and up to 200 output tokens per call. No external subscription, API key, provider quota or per-request charge. Local compute, electricity and model storage are required. Requests can queue behind the single slot. Disable server logging and the model web UI. No prompt history table or intentional storage of real prompts. Process memory and runtime caches are transient. Retain only fictional evaluation examples and results for coursework. Do not expose this unauthenticated loopback listener to a network. A future hosted model needs separate data retention, cost and access review.

The application locates supported phrases and requires one classification per source index. Validate exact keys and labels. If the model drops a phrase, reject the entire response before candidate lookup. Explicit requirement and preference cues take precedence over a weaker classification. Bare lists are conjunctive. Unsupported free text remains a limitation of the vocabulary. Ask for clarification when the model flags uncertainty. The privacy test uses fictional contact details and spies on outgoing requests and application logging.

Accept only the matching text from the form. Reject blank or oversized input locally on the server before external calls (proposed maximum 1,000 characters). Warn against entering private information. Reject contact details, credentials and private application content before transmission. If the text cannot be safely minimized, ask for a rewrite. Never fetch a profile or an application to enrich the prompt. Avoid logging prompts, provider bodies, authorization headers and stack traces containing user data. Keep editable input in the current form only.

Treat both model responses as untrusted data. Require a closed, bounded schema, allowlisted fields and values, and reject extra keys, invalid types, contradictory model output and candidate IDs supplied by extraction. Each criterion must cite an input phrase. Distinguish a vague or conflicting user request (clarification) from corrupt provider output (fallback). For example:

```json
{
  "kind": "criteria",
  "required": [
    { "field": "species", "value": "Cat", "source": "mèo" },
    { "field": "size", "value": "Small", "source": "nhỏ" }
  ],
  "preferred": [
    { "field": "colour", "value": "yellow", "source": "màu vàng" }
  ]
}
```

This is a proposed fixture for “Tôi cần một con mèo nhỏ và thích màu vàng.” It is not a live response. Allow an alternative clarification outcome without executable criteria. Show the interpreted groups for correction. A condition without a supported fact source stays in its original group, marked unverifiable.

### 3. Filter first and rank deterministically (M2)

Query all eligible facts for the PA5 dataset through the pet contract. Project only public ID, name, species, age group, size and recorded traits. Enforce Published and Available in the query itself. A summary page alone would omit later candidates and missing traits. Do not transfer the full catalogue to the model.

Use the pet vocabulary for species, age group and size. Compare approved trait labels using case folding, Unicode normalization and trimmed whitespace. Require a positive match on every mandatory condition. A null value, absent trait or unsupported attribute cannot prove one. Never infer colour from a breed name or infer exercise needs from temperament.

Count one point for each distinct verified preference. Unknowns earn zero and remain visible as unknown. Sort by descending count then ascending ID, and take up to three. Equal weights are easy to check against PA4. The cap bounds the explanation payload. Both are proposed review decisions, not established business rules. Do not show a probability of successful adoption.

### 4. Ground the explanation and recheck the result (M2)

For each selected pet, send a temporary alias and numbered options drawn from verified reasons. Each explanation batch returns one leading reason index per alias. PawLink matches the returned string exactly against the options issued to that alias before selecting a reason. A padded identifier such as `f01` fails even when `f1` is valid. The other verified reasons keep their order. For example, a size match must cite the same pet's verified size and the corresponding criterion. The server renders approved Vietnamese phrases from verified values and lists unknowns itself. Never display free-form provider claims. Reject missing, extra or cross-pet references, unknown reason types and attempts to alter order or decide adoption.

**PAW-99** — Use PR #41's `MatchingCandidateReader.eligibleCandidates()` to rank the full pool before and after each explanation. Recheck an initially empty set. When IDs, order or relevant facts change, discard the batch, select up to three again and obtain fresh reasons once. Two initially empty reads or an empty first full recheck support the empty state. A second change, including the loss of all replacements, produces a change notice. On further churn or timeout during replacement, show the changed state and offer a retry or Discover. Extraction, both possible explanation batches and all reads share the original 20 seconds. Check elapsed time and cancellation before each read and immediately after it resolves. A database query already in flight can finish, but late data cannot start ranking, inference or a retry. Build `/pets/{id}` links locally. UC05 checks visibility again when opened. Four-candidate turnover is a simulated race test, separate from live model evidence.

## Risks / Trade-offs

- **Two model operations** increase latency and cost. Measure total duration, batch reasons and keep manual discovery available. A single model call to choose pets would surrender backend control over eligibility.
- **Incomplete seed data** can yield fewer results. Explain missing evidence and allow refinement. Do not relax conditions automatically.
- **Sensitive free text** can evade simple patterns. Review the privacy checks and outgoing payloads with synthetic examples before any live demonstration. Withhold ambiguous content. Never include secrets in evidence.
- **Concurrent changes** can invalidate suggestions. The final read reduces stale output. It does not reserve a pet. The detail endpoint remains authoritative.
- **Rollback** — Disable live configuration and keep the existing preview and Discover available. There is no data migration to reverse.

## Verification fixtures for Nguyên (N4)

Use the original `apps/web/db/seed/seed.sql` in an isolated database. Replace `NNN` in `00000000-0000-4000-8000-000000000NNN` with the three digits below. These are expected outcomes, not execution evidence.

| Case | Required | Preferred | Expected IDs and checks |
| --- | --- | --- | --- |
| M2-02 | Cat, Small, Young | None | 005 only. 009 has unknown age. |
| M2-04 | Cat, Small | Tinh nghịch | 008, 005, 009. Only 008 verifies the preference. |
| M2-05 | Cat, Small | Yellow | 005, 008, 009. Colour unknown for all three. |
| M2-07 | Cat, Small | Young | 005, 008, 009. Mark 009's age unknown. |
| M2-09 | Cat, Small, Yellow | None | Empty. No structured colour record supports the requirement. |
| M2-03 | Cat, Small | Yellow | Hide or hold 005 in an isolated test, then repeat. Only 008 and 009 remain. Restore the fixture. |

For the visibility matrix include 015 (On Hold), 018 (Not Ready), 021 (Adopted), 022 (Draft) and 024 (Hidden). Repeat against Hiện's H4 integration data before the demo.
