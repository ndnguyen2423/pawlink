# PAW-69 · Guidance and navigation

[PAW-69](https://hanggio2105.atlassian.net/browse/PAW-69) covers UC07. Đàng Trung Hiện owns the work. The AI assistant drafted the implementation, edits and checks under his direction. Independent verification by the student and review by Nguyên remain pending. These credits cover all sections.

## Three-step review

1. Open [the FAQ](http://localhost:3000/faq) as a guest. Tab to a topic, use Enter and Space on a question, then use the index and browser Back. Try [an unknown topic](http://localhost:3000/faq?topic=unknown).
2. Pick Nắng Mai under policies. Compare the published adoption guidance with the policy reached from Mochi. Try contact guidance for Hẻm Liễu. Without UC06 the PA4 tables contain no public contact details, so the page reports that gap. Once the shelter pages are integrated, check the named shelter and its selected section.
3. Use separate guest, U1 and Staff A sessions. Follow each header link. A guest starting intake must return through sign-in. U1 sees personal requests, staff see their shelter workspace, and entering a private URL directly still invokes the destination's access checks.

## Route handoff

| Reader | Entry points |
| --- | --- |
| Everyone | `/`, `/discover`, `/faq`, `/faq?topic=adoption`, `/faq?topic=intake`, `/faq?topic=policy`, `/faq?topic=contact` |
| Guest | `/sign-in`, `/register`, labelled example at `/#matching` |
| User · Phát | `/me/requests`, `/me/intake`, `/me/intake/new`, `/notifications`. Appointment actions stay in the request detail. |
| Staff · Phát and Hiện | `/staff/applications`, `/staff/intake`, `/staff/pets`, `/notifications`. Workspace links require active membership. |
| Shelter integration | `/staff/shelters` and `/shelters/{id}` with `#contact`, `#adoption` and `#intake`. The build detects the PAW-65 editor since dev already has a public placeholder. |
| User · Minh | The fetched PAW-72/73 proposal at `00c4605` suggests `/matching`. No matching or profile page exists in the fetched implementation. `/me/profile` is an unconfirmed convention. The menu offers the labelled AI example until a matching page exists. Confirm the actual paths after integration and rebuild before testing live. |

## Implementation

The branch starts at dev `0027a2b`. OpenSpec `3440cab` precedes implementation `a148cd8`. Native anchors and disclosures preserve URL history and keyboard behavior. The shelter query reads only IDs and names. A selected ID must match a directory entry before the existing policy reader is called. The FAQ has no write operation. No new migration, permission or external provider was introduced.

Shared changes cover the Next configuration, public header, landing shell and actions, pet links and related Playwright cases. An illustrative pet still uses the preview dialog and offers a route to live discovery. Existing authentication and request handlers retain authority.

## Verification · 16 December 2026 ICT

- Node 24.15.0, pnpm 10.32.1, PostgreSQL 16 in an isolated temporary cluster. The PA4 migrations and seed produced 24 pets and five fictional accounts.
- `pnpm --filter web test --testTimeout=30000 --hookTimeout=30000` passed 597/597 across 49 files. The pg client emitted a concurrent-query deprecation warning. Both FAQ files passed 10/10 with default limits. No test timeout configuration was committed.
- `pnpm lint`, `pnpm format:check`, `pnpm typecheck` and `pnpm build` passed. Initial checks caught CommonJS syntax in an ESM config and undeclared environment names. The final config uses ESM and public route-presence flags.
- Chrome 159 via Playwright passed 19 selected navigation, FAQ and responsive cases using an isolated Chrome configuration. All 54 production access probes passed. Additional browser checks followed the guest, user and staff navigation, verified private redirects, visited both shelters and checked document width at 1360 and 375 pixels.
- [Topics](topics.png) · [Policy](policy.png) · [User mobile](user-mobile.png) · [Staff mobile](staff-mobile.png)
- A separate production build used a Git tree simulation with PAW-65/66 at `122476c`. No feature branch was merged. Chrome reached Nắng Mai's public contact, adoption policy and intake fallback via the correct anchors, returned to the selected topic and opened Staff A's own shelter editor. [Combined policy links](combined-policy.png). The first temporary build on C failed due to an incomplete offline package cache and cross-drive module resolution. Building the same combination on D with the local pnpm store succeeded.
- Strict change validation passed before implementation. Git tree simulations also found no code conflicts with PAW-67/68 at `b1a9710`. Live AI matching and signed-in profile checks remain pending implementation by Minh.
