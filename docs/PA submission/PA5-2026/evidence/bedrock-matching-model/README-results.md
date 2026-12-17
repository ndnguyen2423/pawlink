# bedrock-matching-model (PAW-107): results

Branch `feature/PAW-107-bedrock-matching-model`, cut from `origin/dev` `9993052`. Observed on 2026-12-18 on a local machine. **Nothing was sent to AWS**: every Bedrock test uses a fake sender, and the real client was never created. The live check (task 4.1) was not done.

## Task 2.1: the local payloads before the refactor

`local-model.test.ts` records what the local model receives (URL, model name, temperature, token limit, the instruction text start, the phrases, the explanation groups and the JSON schema per key). It passed on the unchanged code and still passes after the instructions and data shaping moved to `model-tasks.ts`, which both adapters use.

## Results

| Check | Result | Log |
| --- | --- | --- |
| `vitest run` (web) | 66 files passed, 1 skipped; 829 tests passed, 10 skipped | `01-web-tests.log` |
| Same with `SOAK_ROUNDS=50` | 66 files, 829 tests passed (this branch does not contain the soak timeout setting of PR #55; no timeout occurred in this run) | `02-soak-50-rounds.log` |
| `pnpm lint` (zero warnings), `typecheck`, `format:check`, `build` | succeeded | `03-lint-typecheck-format-build.log` |
| `probe:access` on the production build, with the provider unset (local default) | 64 of 64 passed | `04-probe-access.log` |

New tests:

- `bedrock-model.test.ts` (fake sender): the request carries the same instruction, data and per-key labels as the local request and a forced tool call; nothing about the account is sent; a provider error, a truncated answer, a refusal, a wrong tool, a non-object answer, an array and a missing answer are all model failures; the log holds neither the prompt, the answer nor the provider message; the abort signal reaches the sender; inside the matching use case a provider failure, an off-schema label and a timeout give the same outcomes as the local model, and private data is refused before any provider call.
- `matching-model.test.ts`: `local` is the default; `bedrock` needs a model id and a region and names only the missing setting; an unknown provider is rejected, with no fallback.

## Task 3.3: secrets, bundle, logs

- No file under `apps/web/.next/static` (the client bundle) mentions Bedrock, the SDK or the setting names.
- A scan of tracked files for key-shaped strings (`AKIA`/`ASIA` keys, `aws_secret_access_key`, private key headers) found nothing.
- `.env.example` has the three setting names, commented out and without values.
- The only dependency added is `@aws-sdk/client-bedrock-runtime` 3.1192.0 (exact version); `pnpm-lock.yaml` gained 393 lines and no deletions after formatting.

## Not done

- **Live check (task 4.1)**: no real call to Bedrock, no credentials, no latency or refusal data. The request shape (Converse API, forced tool, tool input as the JSON schema) follows the SDK types but is **unverified against the real service**, including whether the chosen model accepts `temperature` 0 together with a forced tool.
- The Bedrock model identifier or inference profile for Claude Sonnet 4.6, the region, the quota and the account data terms are still Unknown (task 1.2).
- The PA5 C4 and deployment diagrams were not updated (task 4.2, after approval).
- No browser click-through. A rate limit for a public site is not part of this change.
