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
