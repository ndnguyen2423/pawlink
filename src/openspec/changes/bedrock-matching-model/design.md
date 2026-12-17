## Context

Facts read from `dev` `ecc8acd`, not re-run here:

- `modules/matching/application/match.ts` defines the `Model` port: `extract(hints, signal)` and `explain(groups, signal)`, each returning `unknown`; the use case validates the result (`classify`, `checkedObject`) and enforces a 20 second deadline with an `AbortSignal`. Domain and application do not import any provider.
- `modules/matching/infrastructure/local-model.ts` implements the port with one `fetch` to `http://127.0.0.1:18082/v1/chat/completions` (model name `pawlink-qwen`, temperature 0, `max_tokens` 200, strict JSON schema with enums per key, `redirect: "error"`). It sends only the instruction text and the JSON data. The comment states: fixed loopback destination, no cookies, credentials, profile or raw pet descriptions.
- `app/matching/actions.ts` imports `localModel` and passes it to `match`. There is no configuration switch.
- The PA5 evidence describes a local demo on one Windows laptop with llama.cpp and Qwen3 4B (`docs/PA submission/PA5-2026/Minh/Deployment.md`). The change `live-ai-matching` says no hosted provider has been selected and that there is no remote fallback.
- The deployed host and domain come from PAW-106 (EC2, `https://pawlink.opuslace.dev/`); the AWS region, the Bedrock model identifier or inference profile for Claude Sonnet 4.6 and the account terms are **not known** from the repository.

## Goals / Non-Goals

**Goals:**
- The deployed site can serve matching with Claude Sonnet 4.6 on Bedrock without changing the domain or application layers.
- The local model stays the default, so development, tests and the demo on a laptop do not change.
- The same data, the same validation and the same failure outcomes apply to both providers.

**Non-Goals:**
- Fallback between providers, streaming, caching, storing prompts or answers, fine-tuning.
- Changing the vocabulary, ranking, explanation rules or what the model may decide.

## Decisions

### D1. A second adapter behind the existing port
Add `bedrock-model.ts` implementing `Model`. Alternative considered: change `local-model.ts` to talk to any OpenAI-compatible URL; rejected because Bedrock is not OpenAI-compatible by default and credential signing differs; two small adapters keep each one auditable.

### D2. Selection by configuration, in the composition root
`app/matching/actions.ts` (or a small `modelFor(config)` in the app layer) picks the adapter once from `MATCHING_MODEL_PROVIDER` (`local` by default, `bedrock`). Unknown values fail at startup, not per request. No request input is read.

### D3. Structured output
The local adapter uses `response_format: json_schema` with an enum per key. For Claude on Bedrock the equivalent is a forced tool call or structured output whose input schema has the same enums (implemented with the Converse API and `toolChoice` forcing one tool whose input schema holds the enums; checked only against the SDK types and a fake sender, not against the live service). The application layer keeps validating the result either way, so a provider that ignores the schema cannot widen what is accepted.

### D4. Credentials and configuration
Use the AWS SDK default credential chain on the host (instance role preferred; otherwise the host's own environment outside the repository). Configuration keys, names only, in `.env.example`: `MATCHING_MODEL_PROVIDER`, `BEDROCK_MODEL_ID`, `AWS_REGION`. No value, key or profile is committed. The local AWS profile of a developer is not used by the deployed job.

### D5. Same payload, same instructions
Reuse the instruction strings and the data shaping of the local adapter (move them to a shared function in infrastructure) so the two providers receive identical inputs. A test compares the payloads.

### D6. Tests without AWS
Unit tests use a fake client for success, timeout, refusal, truncated and off-schema answers. The existing live test (`PAWLINK_LIVE_TEST=1`) stays for the local model; a second opt-in live test for Bedrock runs only when the owner enables it with real credentials on the host. Reported results distinguish fake-client tests from live runs.

## Risks / Trade-offs

- **Data leaves the host.** The user's matching phrases and recorded pet facts go to AWS. Mitigation: unchanged screening, minimal payload, no logging of prompts; the team confirms the region and terms before enabling it.
- **Cost and quota.** One search makes up to three business calls: one `extract`, one `explain`, and a second `explain` when the pet list changed during the first (`match.ts`). The three share one 20 s deadline. SDK retries are a different thing: they happen inside one business call, stay under the same abort signal and cannot extend the deadline, but they can add billed requests, so the quota is counted per business call and per SDK attempt separately. A public site can be hammered, so the paid provider is NOT enabled on the public site until a load control exists: sign-in is required, and the team sets a per-user rate limit and a daily cap before turning on `MATCHING_MODEL_PROVIDER=bedrock` there. Data scope is per call: the same minimal phrases and recorded pet facts on all three.
- **Model behavior differs from Qwen.** Labels may differ on edge phrases. Mitigation: run the existing matching tests and the live suite against both and report them separately.
- **Contradicts the earlier local-only decision.** The team must explicitly replace "no remote fallback" by "no automatic fallback; hosted only when configured".
- **Unknowns.** The exact Bedrock identifier, region, quota and data terms; they are recorded as Unknown until the owner provides them.
