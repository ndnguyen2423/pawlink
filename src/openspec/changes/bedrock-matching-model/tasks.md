## 1. Review and setup

- [ ] 1.1 Team review of the proposal, delta spec, design and tasks, including Phạm Thái Minh as owner of the matching context and a decision on D-Risks "data leaves the host"; record who reviewed and when. No code before this.
- [ ] 1.2 The owner provides the Bedrock model identifier or inference profile for Claude Sonnet 4.6, the region and the account data terms; record them in `design.md` (unknown until then). Jira PAW-107 is assigned before work starts.
- [ ] 1.3 Create `feature/PAW-107-bedrock-matching-model` from the latest `dev`; record the tested commit. PAW-106 (deployment) is a dependency for running it on the site, not for the code.

## 2. Adapter and configuration

- [ ] 2.1 Reproduce first: record the current local payloads for `extract` and `explain` (instruction text, data, schema) as a test fixture.
- [ ] 2.2 Extract the shared instruction and payload shaping from `local-model.ts` without changing the local behavior; the existing matching tests stay green.
- [ ] 2.3 Add `bedrock-model.ts` implementing `Model` with a structured-output call (design D3), the 20 second `AbortSignal`, and no logging of prompt or answer.
- [ ] 2.4 Add the provider selection (design D2) with `local` as the default and a startup failure for an unknown value; add the three configuration names to `.env.example` without values.

## 3. Tests

- [ ] 3.1 Fake-client tests: success, timeout, provider error, refusal, truncated answer, off-schema label, missing credentials; each gives the same outcome as the local model.
- [ ] 3.2 A test that the two adapters send the same payload, that a request cannot select the provider, and that private data is refused before any provider call.
- [ ] 3.3 Check that no key, token, profile name or prompt text appears in the repository, the client bundle (`next build` output) or the logs produced by the tests.
- [ ] 3.4 Run the web tests, soak (`SOAK_ROUNDS=50`), the access probe, lint, typecheck, format check and build; save logs under `docs/PA submission/PA5-2026/evidence/bedrock-matching-model/` and report only what was observed.

## 4. Live check and documents

- [ ] 4.1 With the owner, on the host with real credentials and `MATCHING_MODEL_PROVIDER=bedrock`, run the opt-in live test and a manual request; record the real result, latency and any refusal. Reported separately from the fake-client tests.
- [ ] 4.2 Update the PA5 C4 and deployment diagrams and the matching notes to show the hosted provider as an option, after approval, without rewriting the local-model evidence.
- [ ] 4.3 Open the PR to `dev` with the role, three manual steps (local default unchanged; a request on the deployed site; a request with the provider down), results and shared files. A different member reviews it.

## 5. Archive

- [ ] 5.1 After review: sync the delta into the main spec `matching-model-provider`, archive the change and append the AI-LOG record.
