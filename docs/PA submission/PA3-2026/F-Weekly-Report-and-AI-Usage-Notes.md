# F - Weekly Report and AI Usage Notes
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

All four meetings were held via Google Meet. Nguyễn Đức Nguyên, Đàng Trung Hiện, Phạm Thái Minh, and Trịnh Tấn Phát attended every meeting. All times are ICT (UTC+07:00).

## 1. Sprint Planning
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**13 November 2026, 22:00–23:00 ICT.** The team planned the PA3 work by deliverable. Hiện took the Mermaid use-case model (C). Minh took the 27 use-case specifications and their prototype screens (D). Phát took the F2 Pet Discovery implementation for UC04–UC05 (E). Nguyên took the revised Plan and Vision, reporting, integration review, and submission preparation.

## 2. Scrum Meeting 1
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**16 November 2026, 22:00–23:00 ICT.** The team checked work progress and asked about blockers. No blockers were reported. The discussion included the UI style and main colour palette, and checked that everyone understood the project workflows.

## 3. Scrum Meeting 2
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**18 November 2026, 22:00–23:00 ICT.** The team again checked work progress and blockers. No blockers were reported. Across the two Scrum meetings, the team discussed the UI direction and confirmed a shared understanding of the workflows. The team selected claymorphism as the UI style. Individual updates were not available in the supplied notes.

## 4. Sprint Review
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**20 November 2026, 21:30–22:45 ICT.** The team reviewed progress and reported that the assigned work was complete, with the narrated YouTube demo still outstanding. Phát could not record the video in time and asked Nguyên to take over the recording and upload. No other concerns were raised. The PM also confirmed reviewing Pet Discovery pull request #26.

## 5. Jira evidence
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

The screenshots show the issue assignments and statuses displayed by Jira.

![Sprint PA3 backlog showing Parts C, E and the PM task](evidence/jira/sprint-pa3.jpg)

![PAW-43 showing Part D, assignee, Done status and PA3 sprint](evidence/jira/paw-43.jpg)

## 6. AI Usage Notes
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

The team used AI during PA3. The entries below include original prompts supplied by the PM and summaries where the full transcript is unavailable. References to Parts B and C in the prompt excerpts are preserved as written.

- **Nguyễn Đức Nguyên.** Analyse the PA3 requirements and compare them with the PA2 state, propose a roadmap, and explain it. Check for conflicts across submission files A–F. OpenAI Codex desktop on Windows. The PA3 preparation chat contains the request and follow-up work. The PM confirmed the scope, ownership, review of PR #26 and the PA2 outcome. Precise session start time and desktop version are unknown.
- **Đàng Trung Hiện.** Used AI to assess whether earlier project material provided enough context and to check for conflicts. Original prompts supplied by the PM: “Nhận xét nội dung trong file đặc tả usecase của Nguyên và luồng đồ án.md đủ context để làm phần B chưa?” and “Kiểm tra conflict cho tôi”. Model: OpenAI GPT-6.1 Sol. The team cross-reviewed the AI-assisted output. Exact timestamps, the client version, and individual edits were not recorded.
- **Phạm Thái Minh.** Used AI to identify the information needed for the work and requested a push after completion. Original prompts supplied by the PM: “hãy list ra những thông tin cần thiết để thực thi phần C” and “Nếu đã hoàn thiện thì push lên github”. Model: OpenAI GPT-6.1 Sol. The team cross-reviewed the AI-assisted output. Exact timestamps, the client version, and individual edits were not recorded.
- **Trịnh Tấn Phát.** Prepare, implement, verify and archive the OpenSpec change for F2 Pet Discovery (PAW-45). Claude Code with Claude Sonnet 5.5. The detailed PAW-45 record in the accompanying source documentation records the prompts, decisions, changes, validation and gaps.

Codex also helped prepare the submission by integrating the files locally, embedding the prototype images, checking use-case coverage, exporting PDF drafts, running the workspace checks, and preparing the review archive. The relevant commands and results are recorded in the PA3 preparation chat. Part E records the build and test results.

- **Narrated demo and final package.** On 21 November 2026 (ICT, UTC+07:00), Nguyễn Đức Nguyên used OpenAI Codex on Windows to verify the live Pet Discovery flow, automate the capture, revise the script, and export the English video and subtitles. The prompt sequence and resulting checks are in the PA3 preparation chat. Playwright recorded the app, Windows speech synthesis provided the English voice, and FFmpeg combined the capture, audio, and captions. The exact Codex model and desktop version for the video work were not recorded. Nguyên reviewed the initial clip and requested clarification that Hazel is a seeded On Hold pet and that submitting an application alone does not hide a pet. He also requested the English narration and uploaded the revised video. Codex verified the UI scenarios before recording, inspected the exported video and audio streams and sample frames, and checked the public YouTube link without signing in.
