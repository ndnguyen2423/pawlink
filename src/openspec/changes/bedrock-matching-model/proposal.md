## Why

The live matching feature (PR #46, change `live-ai-matching`) calls a local Qwen3 4B model through llama.cpp on `127.0.0.1:18082` (`modules/matching/infrastructure/local-model.ts`). That works for the laptop demo but a deployed site on EC2 (PAW-106) has no GPU server or model file, and the project owner wants it to use Claude Sonnet 4.6 on Amazon Bedrock there. The approved design for the local feature says "private loopback endpoint with no remote fallback" and "no hosted provider has been selected", so using a hosted model is a decision that needs the team's review, not a code detail.

## What Changes

- A second implementation of the existing `Model` port, `infrastructure/bedrock-model.ts`, calls Claude Sonnet 4.6 on Amazon Bedrock with the same two operations (`extract`, `explain`), the same instruction text, the same payload and the same JSON-schema-constrained output as the local adapter.
- The provider is chosen once by server configuration (for example `MATCHING_MODEL_PROVIDER=local|bedrock`), never by a request. The default stays `local`, so tests, development and the existing demo do not change. There is no automatic fallback from one provider to the other.
- AWS credentials are never in the repository, the browser bundle or the logs: the adapter uses the host's default credential chain (an instance role or the host's own environment). The Bedrock model identifier and region are configuration, not code.
- Failure behavior is unchanged: an unavailable service, a timeout (20 s shared by up to three business calls), a refusal or an invalid answer give the same safe outcomes as today (`fallback`, `clarify`, and `changed` when the failure happens during the refresh), and the model never decides an adoption.
- The PA5 C4 and deployment diagrams are updated after approval; the evidence for the local model is not rewritten.
- **Not part of this change:** deploying (PAW-106), changing the ranking, the vocabulary or the screening of private data.

## Capabilities

### New Capabilities
- `matching-model-provider`: which model provider serves matching, what may be sent to it, how credentials and failures are handled. It is a new capability because the specs of `live-ai-matching` (`matching-criteria`, `pet-matching`) are not yet in the main specs; this change adds only the provider rules and does not restate them.

### Modified Capabilities
<!-- None in the main specs. If `live-ai-matching` is archived first, its "no remote fallback" decision must be revised by the team to allow a configured hosted provider. -->

## Impact

- **Code (later, after review):** `apps/web/src/modules/matching/infrastructure/bedrock-model.ts`, the composition in `apps/web/src/app/matching/actions.ts`, tests with a fake Bedrock client, one AWS SDK dependency (`@aws-sdk/client-bedrock-runtime`), and configuration keys in `.env.example` (names only, no values).
- **Bounded contexts:** `matching` infrastructure and the app composition only; domain and application are untouched because they depend on the `Model` port.
- **Privacy and security:** this is the main risk. Today nothing leaves the machine. With Bedrock, the user's matching text and the recorded pet facts leave the host for AWS. `AGENTS.md` says not to send unnecessary personal information to an LLM; the existing screening (`screen`) already rejects private data and the payload carries no cookies, profile or raw descriptions. The team must confirm that this payload is acceptable to send to AWS, in which region, and under which account's data terms.
- **Owner of the matching context:** the local-model design belongs to Phạm Thái Minh (PAW-72 to PAW-76); the change needs his review.
- **Constitution and AGENTS.md:** a hosted provider is an "external provider", which needs a reviewed spec before code. This proposal is that spec.
- **Non-goals:** training or fine-tuning, a second fallback provider, streaming, storing prompts or answers, changing what the model is allowed to decide.
