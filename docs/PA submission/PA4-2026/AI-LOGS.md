# AI Usage Notes for PA4 Part B
**Performed by:** Phạm Thái Minh | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

## 2026-12-02 – PAW-48 – PawLink system context
**Performed by:** Phạm Thái Minh | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

- **Tool, model and platform.** OpenAI Codex desktop, GPT-6, Windows. Exact model build and app version: Unknown. OpenSpec CLI 1.7.0 and Mermaid CLI 11.12.0 were used for verification.
- **Access.** 2 December 2026, ICT (UTC+07:00, Asia/Bangkok). Exact session start: Unknown. A local time check during the session recorded 10:49 ICT.
- **Purpose and AI contributions.** Codex compared the supplied Part B brief and project specification with the repository. It drafted the English architecture document and Mermaid diagram, checked the source references, exported the PDFs, and revised the section credits and this usage record at the user's direction.
- **Student-authored material and assignments.** The group supplied the project requirements, use-case decisions, source code and previous OpenSpec artifacts. The section credits reflect the user's requested review and editing assignments. Individual reviews and edits remain unverified in this record.
- **Validation performed.** Compared the supplied Markdown specification with the copy on `dev` at `0f69359` and inspected the code, manifests, migration and seed at that commit. The application paths and workspace dependency files match `b31b6fb`. OpenSpec found zero active changes and passed strict validation for all three accepted specs. Mermaid CLI rendered the diagram from its Markdown source. This session performed documentation checks only.
- **OpenSpec and supporting history.** PAW-48 is a documentation task listed in the team specification. The feature workflow and the archived F2 change were consulted. This task used the accepted specs and left their lifecycle and artifacts intact. [Reviewed commit](https://github.com/ndnguyen2423/pawlink/commit/0f69359dda47d3746b565a1891573873e0078e6b) · [PAW-45 coverage record](https://github.com/ndnguyen2423/pawlink/blob/0f69359dda47d3746b565a1891573873e0078e6b/src/openspec/changes/archive/2026-11-21-pet-discovery/coverage.md)

## Technical prompt record
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

The prompts below reconstruct the requests and technical checks from the Codex session in English. The Codex conversation is the source record.

- **P01 · Pin the architecture baseline.** Inspect the PawLink GitHub repository and resolve the current `dev` commit. Compare it with `b31b6fb` across `apps/`, `packages/`, the workspace manifests and Docker Compose. Reconcile the attached `PawLink-Project-Specification.md` with the repository copy and cite the commit that supports each implementation claim.
- **P02 · Verify the technology stack.** Read `apps/web/package.json`, the root workspace configuration, `docker-compose.yml`, the first discovery migration and its seed. Report the framework, runtime, database, SQL driver, API entry points and image-storage arrangement. Give authentication, cloud media storage and the LLM integration the status supported by the repository.
- **P03 · Trace the Discovery read path.** Follow the Discover page and both pet GET handlers through their shared application use cases to the PostgreSQL adapter. State where the `Published` and `Available` conditions are enforced and what the database stores for pet photos. Anchor the write-up to the implementation paths.
- **P04 · Draw and explain the system context.** Write one Mermaid diagram with PawLink as the system in scope, Guest, User and Shelter Staff as people, and the planned LLM Service as an external system. Label each directed relationship with its purpose. Use the legend to show which links the baseline supports and which describe approved future behavior.
- **P05 · Check feature and use-case traceability.** Map F1–F9 to all 27 use cases. Identify the working catalogue, static pages and placeholders at the baseline. Describe F5 and F7 as PA4 targets and explain the UC22-A2 follow-up decision and its effect on adoption handover eligibility.
- **P06 · Verify OpenSpec status.** Read the repository's OpenSpec configuration and the archived PAW-45 discovery change. From `src/`, use the pinned CLI to list active changes and validate accepted specs in strict mode. Record the observed results and keep the architecture work scoped to documentation.
- **P07 · Check deliverable integrity.** Extract the Mermaid block from Markdown and render it before exporting the PDFs. Verify repository links against the pinned Git objects, inspect each PDF page for diagram legibility and clipping, and confirm both exports contain their required sections.
- **P08 · Apply the section credits.** Credit Phạm Thái Minh under `Performed by` in the architecture and AI usage documents. Rotate Đàng Trung Hiện, Trịnh Tấn Phát and Nguyễn Đức Nguyên across `Reviewed by` and `Edited by`. Keep the factual record of Codex's contribution and refresh the PDF exports.

# AI Usage Notes for PA4 Part C

## 2026-12-04 — PAW-49 — PA4 Part C: Software Architecture

- **Student:** Đàng Trung Hiện.
- **Tool / model / platform:** OpenAI Codex on Windows. Exact model and client version: Unknown.
- **Accessed at:** 2 and 4 December 2026 (ICT, UTC+07:00). Exact access times: Unknown.
- **Prompt(s) or transcript reference:** PAW-49 Codex conversation, 2 and 4 December 2026 (ICT). Selected prompt summaries supplied by Hiện:
  - Phần C của PA4 yêu cầu những nội dung gì? Liệt kê rõ các đầu việc cần hoàn thành.
  - Giải thích kỹ các công nghệ trong tech stack của dự án và vai trò của OpenSpec.
  - So sánh hai bản tài liệu kiến trúc, chấm điểm theo yêu cầu của PA4 và chỉ ra những điểm còn thiếu.
  - Kiểm tra bản tài liệu đã viết đúng góc nhìn của nhóm chưa, có câu nào mang văn phong hướng dẫn không.
  - Đánh giá bản kiến trúc sau khi cập nhật và xem còn nội dung nào cần chỉnh sửa.
  - Các đường dẫn source code trong từng mục có cần thiết không? Nên giữ hay lược bỏ để tài liệu gọn hơn?
- **Purpose:** Prepare and revise the Part C software architecture document so its diagrams and explanations reflect the implemented PawLink architecture and the PA4 requirements.
- **AI-generated or AI-edited content:** Codex drafted the English prose, component tables, and three Mermaid diagrams in `C-Software-Architecture.md`. It inspected the source code and updated the diagrams to reflect the F5 merge at commit `e26364b`. It also adjusted the document format and removed inline source links at Hiện's request.
- **Student-authored work and edits:** Hiện supplied the PA4 assignment, the PawLink project specification, and feedback on the diagrams. He directed the revisions to the team voice, PA3 formatting, and source-link presentation. Independent edits to the Markdown file: Unknown.
- **Validation performed:** Codex compared the documented architecture with `dev` at `e26364b`, rendered and inspected all three Mermaid diagrams in Chromium, and verified that the diagram source was unchanged after the final formatting and link edits. Student verification and completed peer review: Unknown.
- **Supporting history/evidence:** The PAW-49 Codex conversation contains the original prompts and the diagram rendering results. The revised `C-Software-Architecture.md` contains the three diagrams and identifies the implementation commit. Shared link or export for the conversation: Unknown.
- **OpenSpec:** PAW-49 is an architecture documentation task. The archived PAW-51 handoff (`adoption-applications`) and the PAW-52 proposal (`visit-handover-appointments`) were consulted to distinguish implemented and planned functionality.
