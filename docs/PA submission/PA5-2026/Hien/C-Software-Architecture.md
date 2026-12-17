# C - PawLink software architecture

**Apocalypse · PA5 · H7 · 17 December 2026**

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

[Seven-page PDF](C-Software-Architecture.pdf) · [PAW-71](https://hanggio2105.atlassian.net/browse/PAW-71) · [M5](https://hanggio2105.atlassian.net/browse/PAW-76) · [N8](https://hanggio2105.atlassian.net/browse/PAW-84)

## Reading the demo revision

The [PA4 architecture](../../PA4-2026/C-Software-Architecture.md) documented discovery and adoption at `e26364b`. This revision retains the two PawLink containers and expands the component views to cover intake, appointments, staff publishing, policies, navigation, personal profiles and AI matching. Each view identifies its source revisions. The integrated baseline is [dev `4589f02`](https://github.com/ndnguyen2423/pawlink/commit/4589f02af73ba8b645b6daf56c953bf7f7d107a1). [PR #46](https://github.com/ndnguyen2423/pawlink/pull/46) at `888f057` adds live matching (UC13) and personal profiles (UC24). Both are pending integration. Final review and demo verification remain pending.

**Boundaries.** Dashed boxes identify the system in C.1 and the application container in C.2–6. Arrows show calls or submissions. Blue boxes mark principal application logic, light blue identifies actors, input components or the database, white marks supporting components and teal denotes the external model.

## C.1 · C4 level 2 · PawLink at runtime

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** dev 4589f02  /  AI pending in #46 · [Mermaid](mermaid/C4-Level-2-Containers.mmd)

Three roles share one Next.js application. In PR #46, only the application calls the LLM Service. The original request stays in PawLink.

```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: "Arial, sans-serif"
    fontSize: "18px"
    lineColor: "#476584"
    edgeLabelBackground: "#FFFFFF"
    primaryTextColor: "#112D50"
  flowchart:
    wrappingWidth: 265
    nodeSpacing: 25
    rankSpacing: 49
    padding: 13
    curve: linear
    htmlLabels: true
---
flowchart LR
    accTitle: C.1 - PawLink at runtime
    accDescr: Three roles share one Next.js application. In PR #46, only the application calls the LLM Service. The original request stays in PawLink.
    subgraph System["<b>PawLink · Software system</b>"]
        W["<b>PawLink Web Application</b><br/>Next.js · TypeScript<br/>Pages and server logic"]:::app
        DB[("<b>PawLink Database</b><br/>PostgreSQL<br/>Records and history")]:::db
        W -->|"SQL via pg<br/>TCP 55473"| DB
    end
    G["<b>Guest</b><br/>Public visitor"]:::person
    U["<b>User</b><br/>Applicant or pet finder"]:::person
    S["<b>Shelter Staff</b><br/>Assigned shelters"]:::person
    L["<b>LLM Service</b><br/>llama.cpp · Qwen3 4B<br/>PR #46 pending"]:::external
    G -->|"Browse pets and FAQ<br/>HTTP 3000"| W
    U -->|"Apply · Match in #46<br/>HTTP 3000"| W
    S -->|"Review and publish<br/>HTTP 3000"| W
    W -->|"Labels and cues or<br/>anonymous reasons<br/>HTTP + JSON · 18082"| L
    style System fill:#F4F8FF,stroke:#6086BA,stroke-dasharray:6 4
    classDef person fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef app fill:#124DB3,stroke:#124DB3,color:#FFFFFF
    classDef db fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef external fill:#D4F5F7,stroke:#008999,color:#004B5B
```

**Inside PawLink.** The PawLink Web Application serves React pages, JSON routes and Server Actions from apps/web. The PawLink Database holds account, shelter, pet, request and appointment records.

**Local demo.** M5 records Chrome, Node.js 24, PostgreSQL 18.6 and llama.cpp on one Windows laptop. The LLM Service is a separate system even on loopback. Port numbers describe that run.

Read each arrow from the caller to the service it uses. The browser sends HTTP requests to the web application. The web application uses the PostgreSQL protocol and requests structured JSON from the LLM Service. Responses travel back on those connections. React components and server logic share one Next.js application. Neither the browser nor the model has direct database access.

## C.2 · C4 level 3 · From browser to use case

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** dev 4589f02  /  UC13 and UC24 pending in #46 · [Mermaid](mermaid/C4-Level-3-Web.mmd)

Server pages read data in process. Protected form submissions enter through Server Actions, which resolve the actor before delegating.

```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: "Arial, sans-serif"
    fontSize: "18px"
    lineColor: "#476584"
    edgeLabelBackground: "#FFFFFF"
    primaryTextColor: "#112D50"
  flowchart:
    wrappingWidth: 265
    nodeSpacing: 25
    rankSpacing: 49
    padding: 13
    curve: linear
    htmlLabels: true
---
flowchart LR
    accTitle: C.2 - From browser to use case
    accDescr: Server pages read data in process. Protected form submissions enter through Server Actions, which resolve the actor before delegating.
    subgraph Web["<b>PawLink Web Application</b>"]
        P["<b>Public pages</b><br/>Discover · Pet detail"]:::ui
        H["<b>Help and shelter pages</b><br/>FAQ · Public profile"]:::ui
        U["<b>Member forms</b><br/>Apply · Profile in #46"]:::ui
        S["<b>Staff workspace</b><br/>Pets · Shelter · Review"]:::ui
        Read["<b>Public pet queries</b><br/>Search and detail"]:::app
        Guide["<b>Shelter queries</b><br/>Guidance and policies"]:::app
        Member["<b>User Server Actions</b><br/>Validate form input"]:::app
        Staff["<b>Staff Server Actions</b><br/>Dispatch decisions"]:::app
        Reader["<b>PublicPetReader</b><br/>Eligible pet data"]:::data
        Directory["<b>Shelter readers</b><br/>Directory and versions"]:::data
        Actor["<b>Identity and session</b><br/>Actor and shelter scope"]:::data
        P -->|"Server read"| Read
        Read -->|"Query"| Reader
        H -->|"Server read"| Guide
        Guide -->|"Read"| Directory
        U -->|"Submit"| Member
        S -->|"Submit"| Staff
        Member -->|"Get actor"| Actor
        Staff -->|"Get actor"| Actor
    end
    style Web fill:#F4F8FF,stroke:#6086BA,stroke-dasharray:6 4
    classDef ui fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef app fill:#124DB3,stroke:#124DB3,color:#FFFFFF
    classDef data fill:#FFFFFF,stroke:#6086BA,color:#143563
```

**Public navigation.** The FAQ links to the selected shelter’s adoption, intake or contact section. Without the shelter editor, the guidance helper keeps policy and contact links within the FAQ.

**Access and profile.** Identity resolves the session and active memberships. In PR #46 a User can edit their own display name. Email and previous request details remain unchanged.

Public server pages and the JSON handlers at `/api/pets` and `/api/pets/[id]` use the same public pet queries. Protected forms reach server-side use cases through the actions shown here. `getActor()` resolves the session token before a protected command. Each use case checks ownership or staff membership again. The same appointment forms appear in the relevant request views. Figure C.6 follows the two profile paths.

## C.3 · C4 level 3 · From physical receipt to a listing

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** dev 4589f02  /  #41 and #42 merged · [Mermaid](mermaid/C4-Level-3-Intake.mmd)

Accepting an intake request or confirming a time does not create a pet. Staff record the physical handover before preparing a public listing.

```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: "Arial, sans-serif"
    fontSize: "18px"
    lineColor: "#476584"
    edgeLabelBackground: "#FFFFFF"
    primaryTextColor: "#112D50"
  flowchart:
    wrappingWidth: 265
    nodeSpacing: 25
    rankSpacing: 49
    padding: 13
    curve: linear
    htmlLabels: true
---
flowchart LR
    accTitle: C.3 - From physical receipt to a listing
    accDescr: Accepting an intake request or confirming a time does not create a pet. Staff record the physical handover before preparing a public listing.
    subgraph Web["<b>PawLink Web Application</b>"]
        Intake["<b>Intake use cases</b><br/>Submit · Review · Receive"]:::app
        Policy["<b>Shelter policy reader</b><br/>Current intake version"]:::data
        Repo["<b>Intake repository</b><br/>Decisions and history"]:::data
        Life["<b>Appointment lifecycle</b><br/>Check scope · Close slots"]:::data
        Draft["<b>Pet intake adapter</b><br/>One Draft · Not Ready"]:::data
        Manage["<b>Pet management</b><br/>Edit · Publish · Hide"]:::app
        Records["<b>Pet record store</b><br/>Facts, photos and listing"]:::data
        Intake -->|"On submission"| Policy
        Intake -->|"Record decision"| Repo
        Intake -->|"Check and complete"| Life
        Intake -->|"Create or reuse"| Draft
        Manage -->|"Lock and save"| Records
    end
    DB[("<b>PawLink Database</b><br/>PostgreSQL")]:::db
    Policy -->|"Read version"| DB
    Repo -->|"Save receipt"| DB
    Life -->|"Update slots"| DB
    Draft -->|"Link by request"| DB
    Records -->|"Write pet data"| DB
    style Web fill:#F4F8FF,stroke:#6086BA,stroke-dasharray:6 4
    classDef app fill:#124DB3,stroke:#124DB3,color:#FFFFFF
    classDef db fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef data fill:#FFFFFF,stroke:#6086BA,color:#143563
```

**Receipt and rollback.** Staff confirm physical receipt. The system checks the linked appointments before writing. Under PAW-103, a refusal during completion rolls back the receipt, its history and related writes.

**Publication and photos.** Staff edit records, upload photos and set availability separately from publication. Public reads require Published and Available. #41 also excludes unresolved intake copy and checks photo access on each read.

Start with an Owner Surrender or Found Animal request. On staff confirmation, `confirmReceived` records the actor and time, calls `completeIntakeHandover`, invokes `PgPetIntake.createFromIntake` and publishes the in-app notice. A unique intake link prevents duplicate drafts. The explicit staff edit at `/staff/pets/[id]` is a later transaction. Uploaded WebP bytes stay in PostgreSQL. Public and staff photo routes apply their own access checks. Since #41, only the request ID, shelter ID and species cross into the draft. Staff supply public copy separately. The mismatched-shelter case UC23-10 passed at `aa847c2`. A separate uppercase-ID case remains under review.

## C.4 · C4 level 3 · Who owns a handover decision?

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** dev 4589f02  /  PAW-102 and PAW-103 · [Mermaid](mermaid/C4-Level-3-Coordination.mmd)

Scheduling owns appointments. Adoption manages applications and holds. Intake records receipt. Typed contracts connect these contexts.

```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: "Arial, sans-serif"
    fontSize: "18px"
    lineColor: "#476584"
    edgeLabelBackground: "#FFFFFF"
    primaryTextColor: "#112D50"
  flowchart:
    wrappingWidth: 265
    nodeSpacing: 25
    rankSpacing: 49
    padding: 13
    curve: linear
    htmlLabels: true
---
flowchart LR
    accTitle: C.4 - Who owns a handover decision?
    accDescr: Scheduling owns appointments. Adoption manages applications and holds. Intake records receipt. Typed contracts connect these contexts.
    subgraph Web["<b>PawLink Web Application</b>"]
        Actions["<b>Adoption actions</b><br/>Apply · Review"]:::ui
        Slots["<b>Appointment actions</b><br/>Counter or reschedule"]:::ui
        A["<b>Adoption use cases</b><br/>Review and reservation"]:::app
        T["<b>Appointment use cases</b><br/>Check the locked slot"]:::app
        Deps["<b>Shelter and pet ports</b><br/>Policy and availability"]:::data
        Gateway["<b>Request contracts</b><br/>Adoption and intake facts"]:::data
        Notes["<b>Identity publisher</b><br/>In-app notifications"]:::data
        Actions -->|"Submit or decide"| A
        Slots -->|"Intent and status"| T
        A -->|"Check policy or hold"| Deps
        A -->|"Notify"| Notes
        T -->|"Notify"| Notes
        T -->|"Recheck request"| Gateway
    end
    style Web fill:#F4F8FF,stroke:#6086BA,stroke-dasharray:6 4
    classDef ui fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef app fill:#124DB3,stroke:#124DB3,color:#FFFFFF
    classDef data fill:#FFFFFF,stroke:#6086BA,color:#143563
```

**Policies and reservations.** Shelter staff publish adoption and intake versions separately. A changed adoption policy requires renewed acknowledgement. Older submissions keep their versions. Adoption coordinates the pet hold and waitlist.

**Changing a time.** The form sends the original intent and expected status. Since daeb46b, the server rejects stale actions before writing. The independent H6 rerun for this change is pending.

Composition roots under `app/_composition` supply the application ports with concrete adapters. Adoption calls the pet availability and policy contracts. Scheduling checks adoption or intake request facts before acting. The appointment lifecycle also supports request closure. The application layer coordinates commands, domain rules determine eligibility and infrastructure adapters use the shared pool. These are in-process TypeScript calls. The in-app feed reads stored notices at `/notifications`. For UC16, a counter requires Pending Confirmation and a reschedule requires Confirmed. The server checks both `intent` and `expectedStatus` against the locked row. A mismatch returns `schedule_changed`.

## C.5 · C4 level 3 · How PawLink selects a match

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** PR #46  /  888f057  /  Pending integration · [Mermaid](mermaid/C4-Level-3-Matching.mmd)

The original request stays in PawLink. The model classifies criteria and selects a reason. PawLink ranks and rechecks the pets.

```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: "Arial, sans-serif"
    fontSize: "18px"
    lineColor: "#476584"
    edgeLabelBackground: "#FFFFFF"
    primaryTextColor: "#112D50"
  flowchart:
    wrappingWidth: 265
    nodeSpacing: 25
    rankSpacing: 49
    padding: 13
    curve: linear
    htmlLabels: true
---
flowchart LR
    accTitle: C.5 - How PawLink selects a match
    accDescr: The original request stays in PawLink. The model classifies criteria and selects a reason. PawLink ranks and rechecks the pets.
    subgraph Web["<b>PawLink Web Application</b>"]
        Form["<b>findMatches</b><br/>User only · #46"]:::ui
        M["<b>Matching use case</b><br/>Build canonical hints"]:::app
        Rank["<b>Criteria and rank</b><br/>Facts and preferences"]:::data
        Read["<b>PgPublicPetReader</b><br/>Eligible candidates"]:::data
        Local["<b>Local model adapter</b><br/>1. Labels and cues<br/>2. Anonymous reasons"]:::data
        Form -->|"Request"| M
        M -->|"Rank"| Rank
        M -->|"Recheck"| Read
        M -->|"Two stages"| Local
    end
    DB[("<b>PawLink Database</b><br/>PostgreSQL")]:::db
    L["<b>LLM Service</b><br/>llama.cpp · Qwen3 4B"]:::external
    Read -->|"SQL"| DB
    Local -->|"HTTP JSON<br/>18082"| L
    style Web fill:#F4F8FF,stroke:#6086BA,stroke-dasharray:6 4
    classDef ui fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef app fill:#124DB3,stroke:#124DB3,color:#FFFFFF
    classDef db fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef external fill:#D4F5F7,stroke:#008999,color:#004B5B
    classDef data fill:#FFFFFF,stroke:#6086BA,color:#143563
```

**What the model receives.** The first call sends only canonical criterion labels and recognized cues for required or preferred traits. The second sends anonymous groups of verified reason options. PawLink checks the returned references.

**Limits and recovery.** PawLink returns up to three suggestions. The model calls share a 20-second deadline. Invalid output or a timeout can lead to a fallback or a changed-result state. Matching never reserves a pet or decides adoption.

A Guest sees a labelled example. Only a signed-in User can request live matching. In PR #46, `findMatches` passes the request to `match` inside PawLink. The application screens the text, identifies supported traits and builds `ExtractionHint` values. The adapter serializes `before`, `label` and `after` under positional keys. It never forwards the original sentence. The model returns criterion classes. PawLink validates those classes, reads eligible candidates and ranks recorded facts.

For the second call the adapter assigns aliases such as `c0` and `f0` to groups and options. The model returns reason references. PawLink checks each reference and rereads the eligible set. It can repeat the explanation step once if facts change. Neither call needs account data, raw pet descriptions or database credentials. The adapter posts JSON to `/v1/chat/completions` on loopback. Users can continue at `/discover`.

## C.6 · C4 level 3 · Which records can each role change?

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** Shelters on dev  /  UC24 pending in #46 · [Mermaid](mermaid/C4-Level-3-Profiles.mmd)

A User edits a personal display name. Shelter Staff maintain a shelter’s public details and issue policy versions for their own shelter.

```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: "Arial, sans-serif"
    fontSize: "18px"
    lineColor: "#476584"
    edgeLabelBackground: "#FFFFFF"
    primaryTextColor: "#112D50"
  flowchart:
    wrappingWidth: 265
    nodeSpacing: 25
    rankSpacing: 49
    padding: 13
    curve: linear
    htmlLabels: true
---
flowchart LR
    accTitle: C.6 - Which records can each role change?
    accDescr: A User edits a personal display name. Shelter Staff maintain a shelter’s public details and issue policy versions for their own shelter.
    subgraph Web["<b>PawLink Web Application</b>"]
        User["<b>Profile action · #46</b><br/>/me/profile"]:::ui
        Staff["<b>Shelter actions</b><br/>/staff/shelters"]:::ui
        Id["<b>Identity</b><br/>Own profile"]:::app
        Info["<b>Shelter profile</b><br/>Public contact details"]:::app
        Policy["<b>Shelter policies</b><br/>Adoption or intake"]:::app
        Store["<b>ProfileStore</b><br/>Active User only"]:::data
        Public["<b>PgProfiles</b><br/>Assigned shelter"]:::data
        Versions["<b>Policy store</b><br/>Version history"]:::data
        User -->|"Name"| Id
        Staff -->|"Details"| Info
        Staff -->|"Text"| Policy
        Id -->|"Save"| Store
        Info -->|"Update"| Public
        Policy -->|"Append"| Versions
    end
    DB[("<b>PawLink Database</b><br/>PostgreSQL")]:::db
    Store -->|"SQL"| DB
    Public -->|"SQL"| DB
    Versions -->|"SQL"| DB
    style Web fill:#F4F8FF,stroke:#6086BA,stroke-dasharray:6 4
    classDef ui fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef app fill:#124DB3,stroke:#124DB3,color:#FFFFFF
    classDef db fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef data fill:#FFFFFF,stroke:#6086BA,color:#143563
```

**Personal account.** In PR #46 the profile action passes the session actor to Identity. Its store checks the account ID, User role and active status on every save. The update touches only the display name.

**Shelter records.** The shelter context checks membership and validates contact details. Publishing locks the shelter, compares the expected policy ID and appends a new version for the selected topic.

Two distinct profile actions call different contexts. Identity takes the User ID from the session. Shelter uses the selected shelter ID and verifies the staff scope. The intake form follows the selected shelter when the User changes it, including after validation errors. Submission resolves the current intake policy on the server. Adoption separately checks acknowledgement of its policy version. Public shelter sections are `#adoption`, `#intake` and `#contact`.

## Implementation evidence and handoff

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

[PR #41](https://github.com/ndnguyen2423/pawlink/pull/41), [#42](https://github.com/ndnguyen2423/pawlink/pull/42) and [#43](https://github.com/ndnguyen2423/pawlink/pull/43) were all on dev by [`b708e91`](https://github.com/ndnguyen2423/pawlink/commit/b708e91fb7ebdec4b0962858533ff664e1fab064). The table links each change to source files at the named revision. C.5 and the personal profile path in C.6 describe Minh’s open PR #46. Its M5 context and deployment notes describe a separate local run.

| Area | Figures | Implementation | Pinned evidence |
| --- | --- | --- | --- |
| Web application | C.1–4 | One Next.js application resolves sessions and connects the request contexts to PostgreSQL. | `4589f02` · [_auth/session.ts](https://github.com/ndnguyen2423/pawlink/blob/4589f02af73ba8b645b6daf56c953bf7f7d107a1/apps/web/src/app/_auth/session.ts) · [_composition/appointment.ts](https://github.com/ndnguyen2423/pawlink/blob/4589f02af73ba8b645b6daf56c953bf7f7d107a1/apps/web/src/app/_composition/appointment.ts) · [db/pool.ts](https://github.com/ndnguyen2423/pawlink/blob/4589f02af73ba8b645b6daf56c953bf7f7d107a1/apps/web/src/shared/db/pool.ts) · [application/submit.ts](https://github.com/ndnguyen2423/pawlink/blob/4589f02af73ba8b645b6daf56c953bf7f7d107a1/apps/web/src/modules/adoption/application/submit.ts) · [application/review.ts](https://github.com/ndnguyen2423/pawlink/blob/4589f02af73ba8b645b6daf56c953bf7f7d107a1/apps/web/src/modules/adoption/application/review.ts) |
| Pet records · #41 | C.2–3, C.5 | A private draft links to an intake. Public readers enforce listing, availability and copy checks. | `b708e91` · [infrastructure/pg-pet-intake.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/modules/pet/infrastructure/pg-pet-intake.ts) · [infrastructure/pg-public-pet-reader.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/modules/pet/infrastructure/pg-public-pet-reader.ts) · [application/records.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/modules/pet/application/records.ts) · [application/listing.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/modules/pet/application/listing.ts) · [migrations/0008_pet_management.sql](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/db/migrations/0008_pet_management.sql) |
| Shelters · #42 | C.2–4, C.6 | Staff edit shelter details and publish separate adoption and intake policy versions. | `b708e91` · [application/profiles.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/modules/shelter/application/profiles.ts) · [application/policies.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/modules/shelter/application/policies.ts) · [application/use-cases.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/modules/intake/application/use-cases.ts) · [new/intake-form.tsx](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/app/me/intake/new/intake-form.tsx) · [shelters/actions.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/app/staff/shelters/actions.ts) · [_composition/shelter.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/app/_composition/shelter.ts) |
| Navigation · #43 | C.1–2 | FAQ links use the selected shelter. Build flags control optional routes. | `b708e91` · [_components/navigation.ts](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/app/_components/navigation.ts) · [faq/page.tsx](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/src/app/faq/page.tsx) · [web/next.config.js](https://github.com/ndnguyen2423/pawlink/blob/b708e91fb7ebdec4b0962858533ff664e1fab064/apps/web/next.config.js) |
| Receipt · PAW-103 | C.3 | Receipt checks appointment scope and rolls back if a later step refuses completion. | `7046e3c` · [application/use-cases.ts](https://github.com/ndnguyen2423/pawlink/blob/7046e3c4ad685de03b15564d593c82f34fa13bf4/apps/web/src/modules/intake/application/use-cases.ts) · [application/lifecycle.ts](https://github.com/ndnguyen2423/pawlink/blob/7046e3c4ad685de03b15564d593c82f34fa13bf4/apps/web/src/modules/appointment/application/lifecycle.ts) · [infrastructure/pg-notifications.ts](https://github.com/ndnguyen2423/pawlink/blob/7046e3c4ad685de03b15564d593c82f34fa13bf4/apps/web/src/modules/identity/infrastructure/pg-notifications.ts) |
| Scheduling · PAW-102 | C.4 | The server compares intent and expected status with the locked appointment before writing. | `daeb46b` · [application/scheduling.ts](https://github.com/ndnguyen2423/pawlink/blob/daeb46bdd2a4a9bf843efd27e1d9b2edcffd279e/apps/web/src/modules/appointment/application/scheduling.ts) · [appointments/appointment-forms.tsx](https://github.com/ndnguyen2423/pawlink/blob/daeb46bdd2a4a9bf843efd27e1d9b2edcffd279e/apps/web/src/app/appointments/appointment-forms.tsx) |
| H6 · PR #44 | C.3–4 | Run 3 tested aa847c2. UC23-10 passed. UC16-09 and UC16-10 failed before the intent fix. | `e1f3b00` · [uc16-uc23/run-3.txt](https://github.com/ndnguyen2423/pawlink/blob/e1f3b0070f2c68ed9cd2523f229ffb104e419112/docs/PA%20submission/PA5-2026/evidence/uc16-uc23/run-3.txt) · [uc16-uc23/README.md](https://github.com/ndnguyen2423/pawlink/blob/e1f3b0070f2c68ed9cd2523f229ffb104e419112/docs/PA%20submission/PA5-2026/evidence/uc16-uc23/README.md) · [uc16-uc23/run-1.txt](https://github.com/ndnguyen2423/pawlink/blob/e1f3b0070f2c68ed9cd2523f229ffb104e419112/docs/PA%20submission/PA5-2026/evidence/uc16-uc23/run-1.txt) · [uc16-uc23/run-2.txt](https://github.com/ndnguyen2423/pawlink/blob/e1f3b0070f2c68ed9cd2523f229ffb104e419112/docs/PA%20submission/PA5-2026/evidence/uc16-uc23/run-2.txt) |
| Matching · PR #46 | C.1, C.5 | Pending integration. PawLink sends labels and cues, then anonymous reason groups. | `888f057` · [infrastructure/local-model.ts](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/apps/web/src/modules/matching/infrastructure/local-model.ts) · [matching/actions.ts](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/apps/web/src/app/matching/actions.ts) · [application/match.ts](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/apps/web/src/modules/matching/application/match.ts) · [domain/criteria.ts](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/apps/web/src/modules/matching/domain/criteria.ts) · [domain/rank.ts](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/apps/web/src/modules/matching/domain/rank.ts) |
| M5 and UC24 · #46 | C.1–2, C.6 | M5 supplies demo ports and system names. Personal profile changes still await integration. | `888f057` · [Minh/C4-System-Context.md](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/docs/PA%20submission/PA5-2026/Minh/C4-System-Context.md) · [Minh/Deployment.md](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/docs/PA%20submission/PA5-2026/Minh/Deployment.md) · [application/profile.ts](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/apps/web/src/modules/identity/application/profile.ts) · [infrastructure/pg-profile.ts](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/apps/web/src/modules/identity/infrastructure/pg-profile.ts) · [profile/actions.ts](https://github.com/ndnguyen2423/pawlink/blob/888f057ef0449d6fe455213b24b5c1635183478b/apps/web/src/app/me/profile/actions.ts) |

### Verification history

| Application revision | Observed behavior and remaining checks |
| --- | --- |
| [0027a2b](https://github.com/ndnguyen2423/pawlink/commit/0027a2b18a4682de8bff9d36ceb3d7361edc2577) | Both original H6 runs passed 17/20. UC16-09 and UC16-10 cancelled a confirmed appointment from a stale form. UC23-10 left a partial receipt. |
| [aa847c2](https://github.com/ndnguyen2423/pawlink/commit/aa847c2d472aabe8fee5ec334ec218f3c78ecb3d) | H6 run 3 passed 18/20. After the rollback change at `7046e3c`, UC23-10 rejected the inconsistent shelter link without writing a receipt. UC16-09 and UC16-10 still failed at this revision. |
| [4589f02](https://github.com/ndnguyen2423/pawlink/commit/4589f02af73ba8b645b6daf56c953bf7f7d107a1) | Includes the explicit intent guard from [daeb46b](https://github.com/ndnguyen2423/pawlink/commit/daeb46bdd2a4a9bf843efd27e1d9b2edcffd279e). The H6 tests must capture the original intent and status before submission. No H6 pass is claimed here for this later revision. |

The [PAW-103 follow-up](https://hanggio2105.atlassian.net/browse/PAW-103) reports that an uppercase request UUID can still cause an incorrect refusal for a valid scheduled handover. This differs from the partial write tested in UC23-10. [PAW-102](https://hanggio2105.atlassian.net/browse/PAW-102) needs the independent rerun. [PAW-98](https://hanggio2105.atlassian.net/browse/PAW-98) tracks interpretation of ambiguous cues in PR #46.

### Final integration checks

- Confirm the final demo revision, migrations, route flags, public pet eligibility and model endpoint after PR #46 is integrated. The M5 database had seven migrations. The inspected dev source contains migrations through 0011.
- Confirm the actual performer, reviewer and editor for N8. The [review of the earlier H7 draft](https://github.com/ndnguyen2423/pawlink/pull/45#pullrequestreview-6390183685) requested the corrections in this revision.

### Source and render notes

The six Mermaid files in [mermaid](mermaid/) are the source for the diagrams above. The PDF uses the same diagrams with shorter captions and a linked source map. [H7 verification and AI usage](Verification.md) records the review scope and the checks performed.
