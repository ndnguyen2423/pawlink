# C - PawLink software architecture

**Apocalypse · PA5 · H7 · 17 December 2026**

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

[Seven-page PDF](C-Software-Architecture.pdf) · [PAW-71](https://hanggio2105.atlassian.net/browse/PAW-71) · [M5](https://hanggio2105.atlassian.net/browse/PAW-76) · [N8](https://hanggio2105.atlassian.net/browse/PAW-84)

## Reading the demo revision

The [PA4 architecture](../../PA4-2026/C-Software-Architecture.md) documented discovery and adoption at `e26364b`. This revision retains the two PawLink containers and expands the component views to cover intake, appointments, staff publishing, policies, navigation, personal profiles and AI matching. Each view identifies its source revisions. The combined views describe the planned demo using code from the listed revisions. Human review and a check against the final integrated commit are pending.

**Boundaries.** Dashed boxes identify the system in C.1 and the application container in C.2–6. Arrows show calls or submissions. Blue boxes mark principal application logic, light blue identifies actors, input components or the database, white marks supporting components and teal denotes the external model.

## C.1 · C4 level 2 · PawLink at runtime

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** dev + #41–43 + M5 · [Mermaid](mermaid/C4-Level-2-Containers.mmd)

Three roles use one Next.js application. Only the application opens connections to PostgreSQL and the local model.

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
    accDescr: Three roles use one Next.js application. Only the application opens connections to PostgreSQL and the local model.
    subgraph System["<b>PawLink · Software system</b>"]
        W["<b>PawLink Web Application</b><br/>Next.js · TypeScript<br/>Pages and server logic"]:::app
        DB[("<b>PawLink Database</b><br/>PostgreSQL<br/>Records and history")]:::db
        W -->|"SQL via pg<br/>TCP 55473"| DB
    end
    G["<b>Guest</b><br/>Public visitor"]:::person
    U["<b>User</b><br/>Applicant or pet finder"]:::person
    S["<b>Shelter Staff</b><br/>Assigned shelters"]:::person
    L["<b>LLM Service</b><br/>llama.cpp · Qwen3 4B<br/>External system"]:::external
    G -->|"Browse pets and FAQ<br/>HTTP 3000"| W
    U -->|"Apply, edit and match<br/>HTTP 3000"| W
    S -->|"Review and publish<br/>HTTP 3000"| W
    W -->|"Text or fact options<br/>HTTP + JSON · 18082"| L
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

**Source scope** dev + #41, #42, #43 + Minh · [Mermaid](mermaid/C4-Level-3-Web.mmd)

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
        U["<b>Member forms</b><br/>Profile · Match · Apply"]:::ui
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

**Access and profile.** Identity resolves the session and active memberships. A User can change only their own display name. The profile store reads email but leaves it and previous request details unchanged.

Public server pages and the JSON handlers at `/api/pets` and `/api/pets/[id]` use the same public pet queries. Protected forms reach server-side use cases through the actions shown here. `getActor()` resolves the session token before a protected command. Each use case checks ownership or staff membership again. The same appointment forms appear in the relevant request views. Figure C.6 follows the two profile paths.

## C.3 · C4 level 3 · From physical receipt to a listing

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** dev + #41, #42 · [Mermaid](mermaid/C4-Level-3-Intake.mmd)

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
        Life["<b>Appointment lifecycle</b><br/>Complete or close slots"]:::data
        Draft["<b>Pet intake adapter</b><br/>One Draft · Not Ready"]:::data
        Manage["<b>Pet management</b><br/>Edit · Publish · Hide"]:::app
        Records["<b>Pet record store</b><br/>Facts, photos and listing"]:::data
        Intake -->|"On submission"| Policy
        Intake -->|"Record decision"| Repo
        Intake -->|"On receipt"| Life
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

**Receipt and privacy.** The receipt use case checks staff scope and acceptance. The pet adapter reuses the intake ID on retries. In #41 only IDs and species cross into the draft. Staff enter public copy separately.

**Publication and photos.** Staff edit records, upload photos and set availability separately from publication. Public reads require Published and Available. #41 also excludes unresolved intake copy and checks photo access on each read.

Start with an Owner Surrender or Found Animal request. On staff confirmation, `confirmReceived` records the actor and time, calls `completeIntakeHandover`, invokes `PgPetIntake.createFromIntake` and publishes the in-app notice. A unique intake link prevents duplicate drafts. The explicit staff edit at `/staff/pets/[id]` is a later transaction. Uploaded WebP bytes stay in PostgreSQL. Public and staff photo routes apply their own access checks. The pending-copy exclusion belongs to #41.

## C.4 · C4 level 3 · Who owns a handover decision?

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** dev + #42 · [Mermaid](mermaid/C4-Level-3-Coordination.mmd)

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
        Slots["<b>Appointment actions</b><br/>Times and outcomes"]:::ui
        A["<b>Adoption use cases</b><br/>Review and reservation"]:::app
        T["<b>Appointment use cases</b><br/>Eligibility and outcomes"]:::app
        Deps["<b>Shelter and pet ports</b><br/>Policy and availability"]:::data
        Gateway["<b>Request contracts</b><br/>Adoption and intake facts"]:::data
        Notes["<b>Identity publisher</b><br/>In-app notifications"]:::data
        Actions -->|"Submit or decide"| A
        Slots -->|"Change a slot"| T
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

**History and verification.** The appointment repository records changes. Identity stores in-app notices for the next actor. PAW-102 tracks a stale counterproposal and PAW-103 tracks a partial receipt when the appointment belongs to the wrong shelter.

Composition roots under `app/_composition` supply the application ports with concrete adapters. Adoption calls the pet availability and policy contracts. Scheduling checks adoption or intake request facts before acting. The appointment lifecycle also supports request closure. The application layer coordinates commands, domain rules determine eligibility and infrastructure adapters use the shared pool. These are in-process TypeScript calls. The in-app feed reads stored notices at `/notifications`.

## C.5 · C4 level 3 · How PawLink selects a match

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** Minh + #41 · [Mermaid](mermaid/C4-Level-3-Matching.mmd)

The model labels criteria and selects a reason to show first. PawLink ranks eligible pets and checks the facts again before display.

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
    accDescr: The model labels criteria and selects a reason to show first. PawLink ranks eligible pets and checks the facts again before display.
    subgraph Web["<b>PawLink Web Application</b>"]
        Form["<b>findMatches</b><br/>User action"]:::ui
        M["<b>Matching use case</b><br/>Screen and verify"]:::app
        Rank["<b>Criteria and rank</b><br/>Facts and preferences"]:::data
        Read["<b>PgPublicPetReader</b><br/>Eligible candidates"]:::data
        Local["<b>Local model adapter</b><br/>Extract · Explain"]:::data
        Form -->|"Request"| M
        M -->|"Rank"| Rank
        M -->|"Read again"| Read
        M -->|"Hints"| Local
    end
    DB[("<b>PawLink Database</b><br/>PostgreSQL")]:::db
    L["<b>LLM Service</b><br/>llama.cpp · Qwen3 4B"]:::external
    Read -->|"SQL"| DB
    Local -->|"HTTP JSON"| L
    style Web fill:#F4F8FF,stroke:#6086BA,stroke-dasharray:6 4
    classDef ui fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef app fill:#124DB3,stroke:#124DB3,color:#FFFFFF
    classDef db fill:#E1EFFF,stroke:#3279CE,color:#103869
    classDef external fill:#D4F5F7,stroke:#008999,color:#004B5B
    classDef data fill:#FFFFFF,stroke:#6086BA,color:#143563
```

**Data crossing the boundary.** The adapter sends screened text and phrases, then anonymous groups of reason options. PawLink validates the returned references before displaying reasons. Accounts, profile data and database credentials stay in PawLink.

**Limits and recovery.** PawLink returns up to three suggestions. The model calls share a 20-second deadline. Invalid output or a timeout can lead to a fallback or a changed-result state. Matching never reserves a pet or decides adoption.

A Guest can see a labelled example. Only an authenticated User can submit `/matching`. The server action injects `eligibleCandidates` and `localModel` into `match`. It screens the request, asks for criterion classes, ranks the complete eligible set, then asks for a reason reference for each shortlisted pet. It checks the references against recorded facts and reads the eligible set again. If facts change, the use case can repeat the explanation step once. The adapter posts JSON to `/v1/chat/completions` on the local LLM Service. A User can continue at `/discover` when matching is unavailable.

## C.6 · C4 level 3 · Which records can each role change?

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

**Source scope** #42 + Minh · [Mermaid](mermaid/C4-Level-3-Profiles.mmd)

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
        User["<b>Profile action</b><br/>/me/profile"]:::ui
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

**Personal account.** The profile action passes the session actor to Identity. Its store checks the account ID, User role and active status on every save. The update touches only the display name.

**Shelter records.** The shelter context checks membership and validates contact details. Publishing locks the shelter, compares the expected policy ID and appends a new version for the selected topic.

Two distinct profile actions call different contexts. Identity takes the User ID from the session. Shelter uses the selected shelter ID and verifies the staff scope. The intake form follows the selected shelter when the User changes it, including after validation errors. Submission resolves the current intake policy on the server. Adoption separately checks acknowledgement of its policy version. Public shelter sections are `#adoption`, `#intake` and `#contact`.

## Implementation evidence and handoff

**H7 owner** Đàng Trung Hiện · **Drafting and editing** AI-assisted · **Assigned reviewer** Nguyễn Đức Nguyên · **Human review and final edit** Pending.

The H7 branch started from [dev `0027a2b`](https://github.com/ndnguyen2423/pawlink/commit/0027a2b18a4682de8bff9d36ceb3d7361edc2577). [PR #41](https://github.com/ndnguyen2423/pawlink/pull/41), [PR #42](https://github.com/ndnguyen2423/pawlink/pull/42) and [PR #43](https://github.com/ndnguyen2423/pawlink/pull/43) provide the staff, shelter and navigation changes. Minh’s `b010a65` was on the AI branch at inspection. An isolated Git index combined the web and shared UI changes for source inspection only. It contained 30 page and route files. No branch was merged or deployed by this work.

| Area | Figures | Implementation | Pinned evidence |
| --- | --- | --- | --- |
| Core application | C.1–4 | Next.js resolves the actor, composes the request contexts and shares one PostgreSQL pool. | `0027a2b` · [_auth/session.ts](https://github.com/ndnguyen2423/pawlink/blob/0027a2b18a4682de8bff9d36ceb3d7361edc2577/apps/web/src/app/_auth/session.ts) · [_composition/appointment.ts](https://github.com/ndnguyen2423/pawlink/blob/0027a2b18a4682de8bff9d36ceb3d7361edc2577/apps/web/src/app/_composition/appointment.ts) · [db/pool.ts](https://github.com/ndnguyen2423/pawlink/blob/0027a2b18a4682de8bff9d36ceb3d7361edc2577/apps/web/src/shared/db/pool.ts) |
| Intake and bookings | C.3–4 | Intake records receipt. Appointment lifecycle operations and notifications use the same transaction. | `0027a2b` · [application/use-cases.ts](https://github.com/ndnguyen2423/pawlink/blob/0027a2b18a4682de8bff9d36ceb3d7361edc2577/apps/web/src/modules/intake/application/use-cases.ts) · [application/lifecycle.ts](https://github.com/ndnguyen2423/pawlink/blob/0027a2b18a4682de8bff9d36ceb3d7361edc2577/apps/web/src/modules/appointment/application/lifecycle.ts) · [infrastructure/pg-notifications.ts](https://github.com/ndnguyen2423/pawlink/blob/0027a2b18a4682de8bff9d36ceb3d7361edc2577/apps/web/src/modules/identity/infrastructure/pg-notifications.ts) |
| Adoption | C.2, C.4 | Adoption validates the policy at submission. Review controls holds and waitlisting. Scheduling rechecks eligibility. | `0027a2b` · [application/submit.ts](https://github.com/ndnguyen2423/pawlink/blob/0027a2b18a4682de8bff9d36ceb3d7361edc2577/apps/web/src/modules/adoption/application/submit.ts) · [application/review.ts](https://github.com/ndnguyen2423/pawlink/blob/0027a2b18a4682de8bff9d36ceb3d7361edc2577/apps/web/src/modules/adoption/application/review.ts) · [application/scheduling.ts](https://github.com/ndnguyen2423/pawlink/blob/0027a2b18a4682de8bff9d36ceb3d7361edc2577/apps/web/src/modules/appointment/application/scheduling.ts) |
| Pet records · #41 | C.2–3, C.5 | Receipt creates a private draft. Public reads and matching exclude pending intake copy. Photo bytes stay in PostgreSQL. | `749305e` · [infrastructure/pg-pet-intake.ts](https://github.com/ndnguyen2423/pawlink/blob/749305e76f47f5b4e62775cef83427419b292a12/apps/web/src/modules/pet/infrastructure/pg-pet-intake.ts) · [infrastructure/pg-public-pet-reader.ts](https://github.com/ndnguyen2423/pawlink/blob/749305e76f47f5b4e62775cef83427419b292a12/apps/web/src/modules/pet/infrastructure/pg-public-pet-reader.ts) · [application/records.ts](https://github.com/ndnguyen2423/pawlink/blob/749305e76f47f5b4e62775cef83427419b292a12/apps/web/src/modules/pet/application/records.ts) · [application/listing.ts](https://github.com/ndnguyen2423/pawlink/blob/749305e76f47f5b4e62775cef83427419b292a12/apps/web/src/modules/pet/application/listing.ts) · [migrations/0008_pet_management.sql](https://github.com/ndnguyen2423/pawlink/blob/749305e76f47f5b4e62775cef83427419b292a12/apps/web/db/migrations/0008_pet_management.sql) |
| Shelters · #42 | C.2–4, C.6 | Staff maintain shelter profiles and versioned policies. Intake stores the selected shelter’s current policy reference. | `e0ce780` · [application/profiles.ts](https://github.com/ndnguyen2423/pawlink/blob/e0ce7806c8b97f8dea8de3278ebe89677c711456/apps/web/src/modules/shelter/application/profiles.ts) · [application/policies.ts](https://github.com/ndnguyen2423/pawlink/blob/e0ce7806c8b97f8dea8de3278ebe89677c711456/apps/web/src/modules/shelter/application/policies.ts) · [application/use-cases.ts](https://github.com/ndnguyen2423/pawlink/blob/e0ce7806c8b97f8dea8de3278ebe89677c711456/apps/web/src/modules/intake/application/use-cases.ts) · [new/intake-form.tsx](https://github.com/ndnguyen2423/pawlink/blob/e0ce7806c8b97f8dea8de3278ebe89677c711456/apps/web/src/app/me/intake/new/intake-form.tsx) · [shelters/actions.ts](https://github.com/ndnguyen2423/pawlink/blob/e0ce7806c8b97f8dea8de3278ebe89677c711456/apps/web/src/app/staff/shelters/actions.ts) · [_composition/shelter.ts](https://github.com/ndnguyen2423/pawlink/blob/e0ce7806c8b97f8dea8de3278ebe89677c711456/apps/web/src/app/_composition/shelter.ts) |
| Guidance · #43 | C.1–2 | Role-aware navigation uses build flags. The shelter links resolve to an available page or a local FAQ fallback. | `978a025` · [_components/navigation.ts](https://github.com/ndnguyen2423/pawlink/blob/978a025b8ff3a20060c6a3fb27e05d46969f0088/apps/web/src/app/_components/navigation.ts) · [faq/page.tsx](https://github.com/ndnguyen2423/pawlink/blob/978a025b8ff3a20060c6a3fb27e05d46969f0088/apps/web/src/app/faq/page.tsx) · [web/next.config.js](https://github.com/ndnguyen2423/pawlink/blob/978a025b8ff3a20060c6a3fb27e05d46969f0088/apps/web/next.config.js) |
| Profile and AI · Minh | C.2, C.5–6 | User-only actions handle display names and matching. The matching adapter calls the local HTTP endpoint. | `b010a65` · [application/profile.ts](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/apps/web/src/modules/identity/application/profile.ts) · [infrastructure/pg-profile.ts](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/apps/web/src/modules/identity/infrastructure/pg-profile.ts) · [matching/actions.ts](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/apps/web/src/app/matching/actions.ts) · [application/match.ts](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/apps/web/src/modules/matching/application/match.ts) · [domain/rank.ts](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/apps/web/src/modules/matching/domain/rank.ts) · [infrastructure/local-model.ts](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/apps/web/src/modules/matching/infrastructure/local-model.ts) · [profile/actions.ts](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/apps/web/src/app/me/profile/actions.ts) |
| M5 deployment | C.1, C.5 | Minh’s context and deployment diagrams supply role names, process boundaries and the demo ports. | `b010a65` · [Minh/C4-System-Context.md](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/docs/PA%20submission/PA5-2026/Minh/C4-System-Context.md) · [Minh/Deployment.md](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/docs/PA%20submission/PA5-2026/Minh/Deployment.md) · [Minh/C4-System-Context.mmd](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/docs/PA%20submission/PA5-2026/evidence/Minh/C4-System-Context.mmd) · [Minh/Deployment.mmd](https://github.com/ndnguyen2423/pawlink/blob/b010a658c8f23cfeeb7620cd18296a46a5804766/docs/PA%20submission/PA5-2026/evidence/Minh/Deployment.mmd) |

### Integration checks

- Preserve the shared public-pet query when reconciling #41, #42 and Minh’s changes. Check discovery, direct detail, photos and matching after a listing becomes hidden or unavailable. Keep the navigation flags from #43 alongside the image restrictions in #41.
- [PR #39](https://github.com/ndnguyen2423/pawlink/pull/39) and [PR #44](https://github.com/ndnguyen2423/pawlink/pull/44) contribute verification work. The [H6 evidence](https://github.com/ndnguyen2423/pawlink/blob/37f4a03f77c347adc85b7a92096197a1b297a2cb/docs/PA%20submission/PA5-2026/evidence/uc16-uc23/README.md) records [PAW-102](https://hanggio2105.atlassian.net/browse/PAW-102) and [PAW-103](https://hanggio2105.atlassian.net/browse/PAW-103) on the baseline. Retest both before claiming the intended transaction outcomes on a final build.
- M5’s local run used PostgreSQL 18.6 and seven migrations. The combined source includes additional pet and shelter migrations. Check the applied migrations, ports, route flags and final SHA before N8 packages this section. Use the M5 deployment diagram for physical placement.

### Source and render notes

The six Mermaid files in [mermaid](mermaid/) are the source for the diagrams above. The PDF uses the same diagrams with shorter captions and a linked source map. [H7 verification and AI usage](Verification.md) records the review scope and the checks performed.
