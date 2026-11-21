# E - Pet Discovery
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên (PR #26) | **Edited by:** Phạm Thái Minh

## Implementation scope
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên (PR #26) | **Edited by:** Phạm Thái Minh

PA3 delivers F2 Pet Discovery (UC04–UC05). The public interface follows the team's claymorphism design, using softly shadowed cards and rounded controls. Discover and pet detail pages use the pet application layer and PostgreSQL. Public queries require both Published and Available. Sign-in, application entry, and shelter profile routes are placeholders in this build.

## OpenSpec and verification
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Nguyễn Đức Nguyên (PR #26) | **Edited by:** Phạm Thái Minh

The source includes the archived `2026-11-21-pet-discovery` change under `src/openspec/changes/archive/`, including the proposal, design, scenarios, tasks, and coverage. The project uses OpenSpec in place of Spec Kit, as documented in the [PA2 record of the instructor's approval](https://github.com/ndnguyen2423/pawlink/blob/904c304/docs/PA%20submission/PA2-2026/C-Spec-Kit-Evidence.md#c--openspec-initialization-and-spec-kit-tutorial-training-evidence). The Part E implementation log records the earlier test run. The accompanying `evidence/pet-discovery/` folder contains screenshots from that run.

On the integrated PA3 worktree (dev `a2b0bde` with Pet Discovery `44ac3ca`), lint, type checking, and production build passed with Node.js 24.10.0 and pnpm 10.32.1. Migration and seed completed on a separate local PostgreSQL database with 24 fictional pets. Vitest passed all 198 tests across 20 files. On the running production build, the catalogue and an eligible pet's detail page returned 200. A seeded On Hold pet did not appear in API search and returned 404 from both its direct detail URL and its detail API.

## Narrated demo
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**YouTube demo:** <https://youtu.be/BVrj6au4pAQ>

The 81-second recording shows the live Vietnamese interface with English narration and captions, including keyword search, combined filtering, an empty result, an eligible pet profile, and an unavailable URL for a pet on hold.
