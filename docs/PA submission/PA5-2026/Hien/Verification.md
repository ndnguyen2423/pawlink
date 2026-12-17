# H7 evidence and AI usage

[PAW-71](https://hanggio2105.atlassian.net/browse/PAW-71) · [Architecture](C-Software-Architecture.md) · [PDF](C-Software-Architecture.pdf) · [Sources](mermaid/)

**Responsibility for this record.** Đàng Trung Hiện requested the work and owns H7. The assistant prepared the draft, rendered the diagrams and performed the checks. Nguyễn Đức Nguyên is the assigned reviewer. Human review, editing and acceptance of this revision are pending.

## PR #45 revision · 17 December 2026

[Nguyên’s review](https://github.com/ndnguyen2423/pawlink/pull/45#pullrequestreview-6390183685) covers the draft at `52426ee`. The earlier verification record is preserved below. This revision compares [dev `4589f02`](https://github.com/ndnguyen2423/pawlink/commit/4589f02af73ba8b645b6daf56c953bf7f7d107a1) with [Minh’s open PR #46](https://github.com/ndnguyen2423/pawlink/pull/46) at `888f057`.

| Review item | Evidence and outcome |
| --- | --- |
| Integration | Git ancestry confirms that `b708e91`, `7046e3c`, `aa847c2` and `daeb46b` are on the inspected dev revision. PR #46 is separate. The route inventory contains 28 page and route files on dev and 30 in a temporary combined Git tree. The two additions are `/matching` and `/me/profile`. This was a source comparison only. |
| C.1, C.2 and C.6 | The diagrams identify pending matching and personal profile functionality. M5’s role names, two PawLink containers, separate LLM Service and local ports are preserved. |
| C.3 and C.4 | The receipt flow checks appointment scope before writing. A completion failure triggers transaction rollback. The scheduling form now carries `intent` and `expectedStatus`. Page 7 distinguishes 17/20 on `0027a2b` from 18/20 on `aa847c2`. No independent H6 run on `4589f02` is claimed. |
| C.5 and M5 | The [adapter](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/apps/web/src/modules/matching/infrastructure/local-model.ts#L49-L78) and [M5 text](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/docs/PA%20submission/PA5-2026/Minh/C4-System-Context.md) agree. Minh’s standalone context diagram at this SHA still uses the older “Screened prompt” label. H7 follows the adapter and M5 prose. A joint sign-off is pending. |
| Render and links | The six source files matched their six Markdown blocks. Mermaid 11.16.0 rendered the files in Chrome. Poppler rendered all seven PDF pages for visual review. PyMuPDF confirmed each diagram’s component titles, the revised C.5 caption and nine page 7 links in table order. All 38 distinct pinned file targets resolve in the named Git trees. |

### Isolated adapter check

The assistant ran the matching use case, criteria, ranking and local model adapter from `888f057` with Node 24.15.0. A local fetch stub recorded the two user-message payloads and returned synthetic criterion classes and a reason reference. No model server or production database was contacted.

The synthetic prompt was “Cần mèo nhỏ, thích màu vàng”. The candidate was a small cat with no recorded color. The following JSON array preserves the two captured messages in call order.

```json
[
  {"c0":"cần Mèo","c1":"cần Cỡ nhỏ","c2":"thích Lông vàng"},
  {"c0":{"f0":"Mèo","f1":"Cỡ nhỏ"}}
]
```

The result was `ok` with two catalogue reads. Neither HTTP body contained the original sentence, actor ID, display name, pet ID or pet name. A guest request returned `denied` without another read or model call. This check covers data flow for the example. Live inference, open PAW-98 cases, the PAW-103 UUID follow-up and the final integrated build still require separate verification.

### AI usage for this revision

- **Tool and access** — OpenAI Codex desktop on Windows, GPT-6, exact build unknown. Review started at 18:46 ICT (UTC+07) on 17 December 2026 in conversation `01a27e20-a99c-7d00-ad1a-7932fb0bbc63`.
- **Prompt** — “Ok sửa PAW-71 theo review của Nguyên trên PR #45 cho t đi, đối chiếu dev mới nhất với PR #46 của Minh, cập nhật Markdown, Mermaid, PDF rồi kiểm tra lại, lưu minh chứng, cập nhật Jira và commit push nhánh cũ nha, ko tạo PR mới.”
- **Work and review** — The assistant revised the Markdown, six Mermaid diagrams, PDF and this record. It checked Git revisions, the adapter payloads and the rendered output. No independent student edits or final review of this revision have been confirmed.

## Original draft at 52426ee · Historical verification

| Check | Observation |
| --- | --- |
| Baseline | PA4 Part C identified two containers and documented discovery and adoption. PA5 keeps the same application boundary. The original submission files are unchanged. |
| Source inventory | The branch starts at `0027a2b`. The source map identifies each revision by SHA. PR #39 (`6610bcf`) and PR #44 (`37f4a03`) cover verification work. |
| Static integration | A temporary Git index combined #41 (`749305e`) and #42 (`e0ce780`) with the app and UI changes from #43 (`978a025`) and Minh (`b010a65`). The resulting source tree contained 30 page and route files. The shared SQL condition for public reads and matching retained the pending-copy exclusion. No application branch was merged. |
| M5 comparison | The role names, two PawLink containers, LLM Service and ports 3000, 55473 and 18082 agree with Minh’s local deployment evidence. This is a source comparison. Minh has not confirmed a joint review of H7. |
| Mermaid | Mermaid 11.16.0 in local Chrome rendered all six flowcharts to SVG. The Markdown blocks and standalone sources use the same inputs as the PDF. |
| PDF | Chrome printed the vector diagrams. Poppler rendered seven pages for visual inspection. Long boundary labels were shortened after the first render. The final pages show all six diagrams and a linked source map. |
| Release check | The final integrated demo revision remains unverified. Confirm routes, migrations and model settings after integration, then record its SHA for N8. No application code was changed or deployed. |

The Markdown includes the full source references. A reviewer can render any individual diagram with Mermaid CLI, as shown below from this directory.

```sh
mmdc -i mermaid/C4-Level-2-Containers.mmd -o containers.svg
```

### Original AI usage

- **Tool and time** — OpenAI Codex desktop on Windows, GPT-6, exact build unknown. Source review and drafting started on 17 December 2026 at 16:31 ICT (UTC+07). The first complete seven-page render was checked during the 16:38–16:39 session.
- **Request** — “Ok làm PAW-71 cho t đi, tách nhánh mới từ dev mới nhất, đọc kỹ Jira với sơ đồ PA4, đối chiếu code và các PR chưa merge. Làm đủ C4 cấp 2, 3 bằng tiếng Anh, xuất Mermaid, Markdown với PDF, cập nhật Jira rồi commit push, ko tạo PR nha.”
- **History** — Conversation `01a27e20-a99c-7d00-ad1a-7932fb0bbc63`, branch `chore/PAW-71-c4-diagrams`.
- **Purpose and affected files** — Compare PA4, Jira H7, Minh’s M5 diagrams and pending code. Draft the Part C changes, six Mermaid files, the PDF and this record. Keep the architecture views separate from the deployment and test reports.
- **Student validation** — No subsequent student edits or independent student verification were reported. Review the implementation links and explain the receipt boundary, visibility checks and two model calls before presenting.
