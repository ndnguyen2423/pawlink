# PA5 verification results
**Performed by** Phạm Thái Minh · **Reviewed by** Nguyễn Đức Nguyên · **Edited by** Đàng Trung Hiện

Testing took place on 17 December 2026 (UTC+7) on a local Windows build at commit `1149c81`, including `dev` commit `0891410` and Minh’s changes for AI matching (UC13) and personal profiles (UC24).

## Matching regression tests and application behaviour
**Performed by** Phạm Thái Minh · **Reviewed by** Đàng Trung Hiện · **Edited by** Trịnh Tấn Phát

All **804 tests** across 62 Vitest files passed with live inference enabled. The local model and server rules together identified the exact sets of required criteria and preferences for **20 of 20 prompts**, exceeding the NFR-13 target of 18. Response times ranged from 195 to 710 ms. These 20 synthetic prompts were used during tuning. The score measures regression performance on that set. Independent N4 evaluation requires separate data.

Both automated Playwright runs passed in Chrome in 32.2 seconds total. Each run covered 12 matching inputs with explicit cues, including the two new examples from the review of `d1352f7`. Each run checked the profile and matching flow, including the results layout at viewport widths of 1280 and 390 pixels.

| Test | Environment | Result |
| --- | --- | --- |
| PAW-72 · Initial classification | Live model | 9/20. The model treated some requirements as preferences. |
| PAW-98 · Explicit wording | Live model | 19/20. The request for a senior dog still failed. |
| Initial ranking rules | Live model | 20/20 with bare lists treated as requirements. |
| PAW-72 · First minimized input | Live model | 16/20. Four valid requests triggered clarification. |
| PAW-72 · Final minimized input | Live model | 20/20 with canonical phrases and local cues. The original query stayed within PawLink. |
| PAW-73 · Trailing requirement | Live model and synthetic cats | Only the small cat qualified. Yellow remained a preference. |
| PAW-98 · Nine cue checks | Live Qwen, three synthetic cats and a small dog | Only the cat with a verified Small size qualified. Yellow remained optional and appeared as unknown. |
| PAW-98 · Closing phrases | Simulated model | 24 combinations of two linking words, six endings and two model labels passed. Ten additional cases covered neighbouring criteria and unresolved cues. |
| PAW-73 · Pet visibility | Isolated database and simulated model | Visibility checks passed with the pet reader, migrations and seed data from commit `749305e`. |
| PAW-99 · Availability changes | Simulated model | When three of four candidates became unavailable, the fourth received an updated explanation. Further changes or a timeout triggered a notice. |
| PAW-99 · Second change | Simulated clock and model | With [A] → [B] → [], two valid explanations at 19,000 and 19,999 ms led to a change notice after three reads. A stable replacement returned B. Two initially empty reads returned an empty list without inference for explanations. |
| PAW-99 · Late catalogue read | Controlled promises and simulated time | After the 20-second fallback, a late empty first read triggered no retry. Late records were discarded before ranking. Timely empty results still received a second check. |
| PAW-73 · Reason codes | Simulated provider and Chrome | With two available reasons, only `f0` and `f1` were accepted. Injected `f00`, `f01` and `f2` each produced a safe alert, no suggestions and a working link to Discover. |
| PAW-75 · Profile ownership | Isolated database | Tests covered two accounts. The application rejected invalid values and disallowed fields, and preserved earlier adoption details. |
| PAW-89 · Browser flow | Chrome and live model | The updated display name persisted across sign-out and sign-in. The test restored the original name. |

**Before and after.** On `d1352f7`, adding “với mình” or “nhé bạn” to the required size returned cats with Large or missing sizes. On `40965b6` only the Small cat qualified. An additional local comparison of 480 generated variants passed 120 on the previous version and 480 on this revision. These variants overlap with the regression tests and were generated separately from the reviewer’s independent set.

**Browser results.** For “Tôi cần một con mèo nhỏ và thích màu vàng.”, PawLink returned Patches, Maple and Bí Ngô. All three met the species and size requirements. Their records lacked coat colour, so the results marked that preference as unknown. The link for Patches opened the correct public profile.

**Negative checks.** The matching tests simulate blank and vague requests, unavailable service, a 20-second timeout and malformed responses. Blank or vague requests prompt revision. Service failures offer Discover. A missing required classification blocks ranking. A weakened size is restored from explicit wording. Separate tests with a fictional street address and a slash-separated phone number recorded zero provider calls, catalogue reads or console writes. Hidden and held pets disappear on a new query and old links cannot retrieve them. A separate stalled retry stopped at the original 20-second deadline.

## Test environment and quality checks
**Performed by** Phạm Thái Minh · **Reviewed by** Trịnh Tấn Phát · **Edited by** Nguyễn Đức Nguyên

The Windows environment used Node.js 24, pnpm 10.32.1 and a dedicated local PostgreSQL database. Of the 24 fictional pet records, 14 were eligible for matching at the time of verification.

The local inference server ran llama.cpp b13368 with `Qwen3-4B-Q4_K_M.gguf` from `Qwen/Qwen3-4B-GGUF`. The model file had SHA-256 digest `7485fe6f11af29433bc51cab58009521f205840f5b4ae3a32fa7f92e8534fdf5`.

The files `pr46-1149c81.jsonl` and `pr46-1149c81.txt` in the repository’s PA5 evidence directory record the fixed prompts and test results for this revision.

The build, type checks, lint checks and strict OpenSpec validation for both changes passed. The PostgreSQL client emitted a deprecation warning about concurrent queries during the test run.
