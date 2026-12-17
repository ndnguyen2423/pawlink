# H7 evidence and AI usage

[PAW-71](https://hanggio2105.atlassian.net/browse/PAW-71) · [Architecture](C-Software-Architecture.md) · [PDF](C-Software-Architecture.pdf) · [Sources](mermaid/)

**Responsibility for this record.** Đàng Trung Hiện requested the work and owns H7. The assistant prepared the draft, rendered the diagrams and performed the checks. Nguyễn Đức Nguyên is the assigned reviewer. Human review, editing and acceptance of this revision are pending.

## Scope of verification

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

## AI usage

- **Tool and time** — OpenAI Codex desktop on Windows, GPT-6, exact build unknown. Source review and drafting started on 17 December 2026 at 16:31 ICT (UTC+07). The first complete seven-page render was checked during the 16:38–16:39 session.
- **Request** — “Ok làm PAW-71 cho t đi, tách nhánh mới từ dev mới nhất, đọc kỹ Jira với sơ đồ PA4, đối chiếu code và các PR chưa merge. Làm đủ C4 cấp 2, 3 bằng tiếng Anh, xuất Mermaid, Markdown với PDF, cập nhật Jira rồi commit push, ko tạo PR nha.”
- **History** — Conversation `01a27e20-a99c-7d00-ad1a-7932fb0bbc63`, branch `chore/PAW-71-c4-diagrams`.
- **Purpose and affected files** — Compare PA4, Jira H7, Minh’s M5 diagrams and pending code. Draft the Part C changes, six Mermaid files, the PDF and this record. Keep the architecture views separate from the deployment and test reports.
- **Student validation** — No subsequent student edits or independent student verification were reported. Review the implementation links and explain the receipt boundary, visibility checks and two model calls before presenting.
