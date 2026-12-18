# CN3 · Personal profiles and AI matching
**Performed by** Phạm Thái Minh · **Reviewed by** Nguyễn Đức Nguyên · **Edited by** Đàng Trung Hiện

In the profile test, the account owner changed the display name and signed in again. The new name persisted, while earlier adoption applications retained their original contact details.

The matching tests used a local model and fictional pet records. Two requests illustrate how the same mandatory criteria can produce different rankings.

| Request | Required criteria | Preference and result |
| --- | --- | --- |
| “Tôi cần một con mèo nhỏ và thích màu vàng.” | Small cat | Patches, Maple and Bí Ngô qualified. None had a recorded coat colour, so PawLink marked yellow as unknown for all three. |
| “Tìm cho mình mèo nhỏ, ưu tiên tinh nghịch.” | Small cat | Maple ranked first because its record listed a playful temperament. |

PawLink rechecks availability before presenting results. A suggestion neither reserves a pet nor approves an adoption. Shelter staff decide each application. If the model is unavailable, users can search manually with the filters in Discover.

## N9 · AI assistance and verification
**Performed by** Phạm Thái Minh · **Reviewed by** Đàng Trung Hiện · **Edited by** Trịnh Tấn Phát

Codex desktop on Windows (GPT-6 family, exact build unknown) assisted with OpenSpec, implementation, testing, diagrams and documentation. The transcript “Review PA5 task assignments and timeline” covers work on 16 December 2026 around 19:16–19:26 and on 17 December from 15:02 (UTC+7). During the evening review, the prompt “kiểm tra lại những gì đã được feedback trên jira, sau đó sửa lại và test thật kĩ” led to additional checks of suffixes and catalogue changes. The regression tests cover Vietnamese polite endings and a successful second explanation one millisecond before the deadline. At 22:49 (UTC+7), a further review of PR #46 prompted a comparison of the old and revised handling of “với mình” and “nhé bạn”. With the same synthetic animals and model responses, the revised code preserved the required size in both requests. At 23:50 (UTC+7), the follow-up “vẫn còn lỗi như trên ảnh” referred to [the review of `86c891d`](https://github.com/ndnguyen2423/pawlink/pull/46#pullrequestreview-6395724334). Controlled promises and simulated provider output reproduced the deadline and reason-code errors. Browser checks verified the manual search route after the corrections. PawLink used a separate local Qwen3 4B model for matching.

In the first evaluation, the model sometimes treated explicit requirements as preferences. PawLink identified the exact set of required criteria in 9 of 20 prompts. Checking explicit wording raised the result to 19 of 20. Treating unqualified lists as requirements corrected the remaining case on the same test set.
