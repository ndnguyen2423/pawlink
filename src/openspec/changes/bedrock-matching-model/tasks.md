## 1. Review and setup

- [ ] 1.1 Team review of the proposal, delta spec, design and tasks, including Phạm Thái Minh as owner of the matching context and a decision on D-Risks "data leaves the host"; record who reviewed and when. No code before this.
  - Not ticked: the user reported on 2026-12-18 that all proposals are approved, but no review of PR #54 is recorded on GitHub, and no review by Phạm Thái Minh (owner of the matching context) is recorded. Tick it when the review is on the PR (who and when).
- [ ] 1.2 The owner provides the Bedrock model identifier or inference profile for Claude Sonnet 4.6, the region and the account data terms; record them in `design.md` (unknown until then). Jira PAW-107 is assigned before work starts.
  - Open: the owner has not provided the Bedrock model id, the region or the account data terms. The code takes them from `BEDROCK_MODEL_ID` and `AWS_REGION`, so nothing is hard-coded.
- [x] 1.3 Create `feature/PAW-107-bedrock-matching-model` from the latest `dev`; record the tested commit. PAW-106 (deployment) is a dependency for running it on the site, not for the code.
  - Branch `feature/PAW-107-bedrock-matching-model` cut from `origin/dev` `9993052` on 2026-12-18.

## 2. Adapter and configuration

- [x] 2.1 Reproduce first: record the current local payloads for `extract` and `explain` (instruction text, data, schema) as a test fixture.
- [x] 2.2 Extract the shared instruction and payload shaping from `local-model.ts` without changing the local behavior; the existing matching tests stay green.
  - `model-tasks.ts` (`modelOver`) now holds the instructions and data shaping; `local-model.ts` uses it; the recorded local payloads are unchanged.
- [x] 2.3 Add `bedrock-model.ts` implementing `Model` with a structured-output call (design D3), the 20 second `AbortSignal`, and no logging of prompt or answer.
  - Written against the SDK types, with the Converse API and a forced tool call (design D3). Unverified against the live service.
- [x] 2.4 Add the provider selection (design D2) with `local` as the default and a startup failure for an unknown value; add the three configuration names to `.env.example` without values.
  - Selection is in `app/_composition/matching-model.ts` and is read once in `app/matching/actions.ts`.

## 3. Tests

- [x] 3.1 Fake-client tests: success, timeout, provider error, refusal, truncated answer, off-schema label, missing credentials; each gives the same outcome as the local model.
- [x] 3.2 A test that the two adapters send the same payload, that a request cannot select the provider, and that private data is refused before any provider call.
- [x] 3.3 Check that no key, token, profile name or prompt text appears in the repository, the client bundle (`next build` output) or the logs produced by the tests.
- [x] 3.4 Run the web tests, soak (`SOAK_ROUNDS=50`), the access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/bedrock-matching-model/` and report only what was observed.

## 4. Live check and documents

- [ ] 4.1 With the owner, on the host with real credentials and `MATCHING_MODEL_PROVIDER=bedrock`, run the opt-in live test and a manual request; record the real result, latency and any refusal. Reported separately from the fake-client tests.
  - Open: needs real credentials on the host and the owner. Nothing was sent to AWS so far.
- [ ] 4.2 Update the PA5 C4 and deployment diagrams and the matching notes to show the hosted provider as an option, after approval, without rewriting the local-model evidence.
- [ ] 4.3 Open the PR to `dev` with the role, three manual steps (local default unchanged; a request on the deployed site; a request with the provider down), results and shared files. A different member reviews it.

## 5. Archive

- [ ] 5.1 After review: sync the delta into the main spec `matching-model-provider`, archive the change and append the AI-LOG record.
- [x] 3.3 Fake-client tests for Nguyên's review: the second explanation after a refresh is cancelled by the shared deadline and returns `changed`; the first-call timeout still returns `fallback`; the local endpoint is never called when Bedrock fails.
