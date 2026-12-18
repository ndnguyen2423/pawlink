# C — OpenSpec Initialization and Spec Kit Tutorial Training Evidence
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

The instructor approved using OpenSpec in place of Spec Kit for the project's specification workflow. The team migrated the active workflow to OpenSpec while retaining the four members' training evidence for the instructor-provided GitHub Spec Kit tutorial. The team representative supplied the member-to-screenshot mapping and confirmed the learning summaries. The screenshots do not record individual viewing dates.

## 1. Initialization Record
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

| Item | Record |
| --- | --- |
| Instructor-approved workflow | OpenSpec replaces Spec Kit for project specification work, as confirmed by the team representative. |
| Initialization | Trịnh Tấn Phát initialized OpenSpec on 6 November 2026, as recorded by the team representative. |
| CLI and setup | OpenSpec CLI `1.7.0`. The migration record documents `openspec init --tools none src`; the project README also documents running `openspec init --tools none` from `src/`. |
| Project root and configuration | Project root: `src/`. Configuration: `src/openspec/config.yaml`. |
| Ratified constitution | `src/openspec/constitution.md`, version `1.1.0`, ratified 3 November 2026 and last amended 6 November 2026. The amendment updates the specification workflow and preserves the original ratification date. |
| Other initialization artifacts | The OpenSpec initialization snapshot contains the configuration and constitution above. No feature specifications or active changes were present in the repository at migration time. |
| GitHub history | OpenSpec setup commit `d698d51` was authored on 6 November 2026. Migration PR [#23](https://github.com/ndnguyen2423/pawlink/pull/23) was merged into `dev` on 7 November 2026 as commit [`4330a42`](https://github.com/ndnguyen2423/pawlink/commit/4330a42064e03ac969e3d092bb538af30e296ee1). |
| PA2 artifact copies | Copies of `config.yaml` and `constitution.md` are included in this package under `src/openspec/`. |

## 2. Individual Training Evidence
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

The team representative confirms that all four members completed the instructor-provided [GitHub Spec Kit tutorial](https://www.youtube.com/watch?v=a9eR1xsfvHg) before the project migrated to OpenSpec. One screenshot was supplied for each member. The screenshots show the video near its end but do not display viewing dates; individual completion dates were not recorded.

### 2.1 Nguyễn Đức Nguyên
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Đàng Trung Hiện

**Tutorial:** [The ONLY guide you'll need for GitHub Spec Kit](https://www.youtube.com/watch?v=a9eR1xsfvHg)

**Learning summary:** I learned to establish stable project rules in a constitution before detailing individual features. During review, I can compare a proposal and its acceptance criteria against those rules, flag conflicts early, and keep implementation aligned with the approved product requirements.

**Screenshot evidence:** Tutorial video at approximately 39:53 of 40:00, supplied for Nguyễn Đức Nguyên.

![Nguyễn Đức Nguyên's GitHub Spec Kit tutorial screenshot](evidence/spec-kit/nguyen.png)

### 2.2 Phạm Thái Minh
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Tutorial:** [The ONLY guide you'll need for GitHub Spec Kit](https://www.youtube.com/watch?v=a9eR1xsfvHg)

**Learning summary:** I learned to turn a feature idea into user scenarios and testable acceptance criteria before selecting a technical approach. Making unclear behavior explicit gives the team a shared scope and provides concrete conditions for reviewing the plan and checking the implementation.

**Screenshot evidence:** Tutorial video at approximately 38:50 of 40:00, supplied for Phạm Thái Minh.

![Phạm Thái Minh's GitHub Spec Kit tutorial screenshot](evidence/spec-kit/minh.png)

### 2.3 Đàng Trung Hiện
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

**Tutorial:** [The ONLY guide you'll need for GitHub Spec Kit](https://www.youtube.com/watch?v=a9eR1xsfvHg)

**Learning summary:** I learned how a design explains the technical approach for satisfying a reviewed specification, while tasks divide that approach into assignable work. Recording dependencies and relevant checks helps the team sequence implementation and verify that each requirement is covered.

**Screenshot evidence:** Tutorial video at approximately 39:48 of 40:00, supplied for Đàng Trung Hiện.

![Đàng Trung Hiện's GitHub Spec Kit tutorial screenshot](evidence/spec-kit/hien.png)

### 2.4 Trịnh Tấn Phát
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

**Tutorial:** [The ONLY guide you'll need for GitHub Spec Kit](https://www.youtube.com/watch?v=a9eR1xsfvHg)

**Learning summary:** I learned to review the specification, design, and task list as one traceable set. Checking that the tasks implement the accepted requirements, include relevant tests, and respect stated dependencies can reveal gaps before coding and gives reviewers a clear path from the original need to the delivered change.

**Screenshot evidence:** Tutorial video at approximately 37:50 of 40:00, supplied for Trịnh Tấn Phát.

![Trịnh Tấn Phát's GitHub Spec Kit tutorial screenshot](evidence/spec-kit/phat.png)
