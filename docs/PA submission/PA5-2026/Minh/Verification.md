# PA5 verification and handoff
**Performed by** Phạm Thái Minh with Codex assistance · **Reviewed by** Pending · **Edited by** Pending student verification

17 December 2026, UTC+7. Local Windows build from dev 0027a2b plus Minh's UC13 and UC24 changes. These observations describe the local demo. Team acceptance and the shared deployment are pending.

## N4 · Live matching and fixture evidence
**Performed by** Phạm Thái Minh with Codex assistance · **Reviewed by** Pending · **Edited by** Pending student verification

The final run of 52 Vitest files passed all 625 tests with live inference enabled. The final 20 synthetic prompts took 505–9,240 ms per request. The combined model and server rules recovered the exact required set for 20/20, above the NFR-13 target of 18. This was a fixed development set used during tuning. It cannot establish accuracy on unseen requests. A separate Playwright test completed two Chrome runs of the signed-in profile and matching flow at 1280 and 390 pixels.

| Evidence | Mode | Observation |
| --- | --- | --- |
| PAW-72 · evidence/live1.jsonl | Live, initial run | 9/20. The model weakened explicit constraints. |
| PAW-98 · evidence/live3.jsonl | Live, intermediate | 19/20 after enforcing explicit cues. The senior dog query still failed. |
| evidence/final-tests.jsonl | Live, final | 20/20 after treating bare lists as mandatory. Raw synthetic inputs, expected and returned fields, IDs, reasons, unknowns and timing are preserved. |
| PAW-73 · evidence/h4-isolated.txt | Isolated DB and simulated model | Repeated visibility checks with Hiện's pet reader, migrations and seed from 749305e. No shared branch merge. |
| PAW-99 · match.test.ts | Simulated | Three of four candidates drop out. The fourth receives a new reason. Further churn or timeout yields a change notice. |
| PAW-75 · profile.integration.test.ts | Isolated DB | Two accounts, rejected fields and invalid data, sign-out and sign-in, original application preserved. |
| PAW-89 · evidence/browser.txt and PNGs | Chrome and live model | Two automated runs passed. The temporary display name was restored. Personal rehearsal is still required. |

**Reproduce the main journey.** Sign in as the first seeded User. Open `/me/profile`, save a new name, then sign out and back in. Open `/matching` and send “Tôi cần một con mèo nhỏ và thích màu vàng.” Verify that Patches, Maple and Bí Ngô qualify, with colour marked unknown. Open Patches and verify its public profile. Fixture IDs share the prefix `00000000-0000-4000-8000-000000000` and suffixes 005, 008 and 009 respectively.

**Negative checks.** The matching tests simulate blank and vague requests, unavailable service, a 20-second timeout and malformed responses. Blank or vague requests prompt revision. Service failures offer Discover. A missing required classification blocks ranking. A weakened size is restored from explicit wording. A synthetic address and phone number cause zero provider calls or application log writes. Hidden and held pets disappear on a new query and old links cannot retrieve them. The change test uses a simulated delay of 19 seconds followed by a stalled retry.

## Local setup and checks
**Performed by** Phạm Thái Minh with Codex assistance · **Reviewed by** Pending · **Edited by** Pending student verification

Use Node.js 24 and pnpm 10.32.1. Run the current repository's PostgreSQL migrations against a dedicated local database. Only seed a new demo database. The demo laptop already has 24 pets, 14 eligible at the time of verification. The model and local database files are deliberately outside Git.

Run llama.cpp b13368 with Qwen3-4B-Q4_K_M.gguf from the Qwen/Qwen3-4B-GGUF repository. Verify SHA-256 `7485fe6f11af29433bc51cab58009521f205840f5b4ae3a32fa7f92e8534fdf5`. The following example uses the verified laptop's device index. Check `--list-devices` on other machines.

```text
llama-server -m Qwen3-4B-Q4_K_M.gguf -a pawlink-qwen --host 127.0.0.1 --port 18082 -dev Vulkan1 -ngl 99 -c 4096 -np 1 --reasoning off --no-webui --log-disable
```

Run the checks from the repository root in PowerShell with the model running.

```powershell
pnpm --filter web check-types
pnpm --filter web lint
pnpm --filter web build
$env:PAWLINK_LIVE_TEST = '1'
pnpm --filter web exec vitest run --disableConsoleIntercept
```

Build, type checks, lint and both strict OpenSpec validations passed. The suite also printed a pg client concurrency deprecation warning. The feature works with the tested pg version. Recheck before a major database driver upgrade.

**Integration notes.** Keep the H4 public gate including the pending intake-copy exclusion when combining with #41. Reuse the same MatchingCandidateReader. The H5 navigation checks for `/me/profile` and `/matching`. The current branch also links both from `/me/requests`. Shared files include the public pet reader and contract, landing preview, requests page, global styles and Turbo test environment.
