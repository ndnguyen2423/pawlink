# C - Software Architecture
**Performed by:** Đàng Trung Hiện | **Reviewer:** Phạm Thái Minh | **Editor:** Nguyễn Đức Nguyên

**Project:** PawLink\
**Group:** Apocalypse\
**Version:** PA4 revision

We describe PawLink's architecture on `dev` at commit `e26364b`, which includes the PAW-51 merge. The C4 Level 2 diagram shows the application and database. Two Level 3 diagrams show the web application's frontend and backend components. Pet Discovery shows our public read path. Adoption Application Management shows how we handle authenticated requests and persist changes.

## 1. Container Diagram (C4 Level 2)
**Performed by:** Đàng Trung Hiện | **Reviewer:** Nguyễn Đức Nguyên | **Editor:** Trịnh Tấn Phát

```mermaid
flowchart LR
    Guest["Guest<br/>[Person]"]
    User["User<br/>[Person]"]
    Staff["Shelter Staff<br/>[Person]"]

    subgraph PawLink["PawLink [Software System]"]
        Web["PawLink Web Application<br/>[Container: Next.js, React, TypeScript]"]
        DB[("PawLink Database<br/>[Container: PostgreSQL]")]
        Web -->|"Reads and writes data [PostgreSQL over TCP]"| DB
    end

    Guest -->|"Browses pets [HTTP]"| Web
    User -->|"Submits and tracks applications [HTTP]"| Web
    Staff -->|"Reviews applications for assigned shelters [HTTP]"| Web
```

*Figure C.1. Our two containers and the actors who use the application. The HTTP labels describe the local environment.*

| Container | Responsibilities and services | Technology | Communication |
| --- | --- | --- | --- |
| **PawLink Web Application** | Renders public discovery and pet profiles, serves public pet JSON endpoints, handles accounts and sessions, and provides applicant pages, shelter staff review pages, and in-app notifications. | Next.js App Router, React, TypeScript, and Node.js. | Receives browser requests over HTTP in local development. Uses Next.js Server Actions for protected form submissions and `pg` to access PostgreSQL through a shared pool. |
| **PawLink Database** | Stores shelters, pets, photo metadata, accounts, sessions, staff memberships, notifications, shelter policy versions, and adoption records and history. | PostgreSQL, run through Docker Compose in local development. | Receives parameterised SQL from the web application via the PostgreSQL protocol over TCP. |

The application and database are the two C4 containers. Next.js serves the pages and hosts the application logic within `apps/web`. Review and submission use the same application and database as public discovery.

## 2. Frontend Component Diagram (C4 Level 3)
**Performed by:** Đàng Trung Hiện | **Reviewer:** Trịnh Tấn Phát | **Editor:** Phạm Thái Minh

```mermaid
flowchart TB
    subgraph Web["PawLink Web Application [Container] — Frontend View"]
        direction TB
        Discover["Discover Page<br/>[Component]"]
        Detail["Pet Detail Page<br/>[Component]"]
        Apply["Adoption Application Form<br/>[Component]"]
        Requests["My Requests<br/>[Page group]"]
        Staff["Staff Review Workspace<br/>[Page group]"]
        PublicUseCases["Public Pet Use Cases<br/>[Backend component, Figure C.3]"]
        Actions["Adoption Server Actions<br/>[Backend component group, Figure C.3]"]

        Discover -->|"Pet card links to the profile"| Detail
        Detail -->|"Apply opens the form, via sign-in for guests"| Apply
        Discover -->|"Calls searchPublicPets on the server"| PublicUseCases
        Detail -->|"Calls getPublicPet on the server"| PublicUseCases
        Apply -->|"Submits application"| Actions
        Requests -->|"Sends information or withdraws"| Actions
        Staff -->|"Submits review decisions"| Actions
    end
```

*Figure C.2. Our public and protected presentation components, with their connections to backend components within the same web application.*

| Component | Responsibility and relationships |
| --- | --- |
| **Discover Page** | Renders the search and filter form, catalogue cards, pagination, and result feedback. The form submits `GET /discover` with URL parameters. The server-rendered page calls `searchPublicPets()` directly. |
| **Pet Detail Page** | Calls `getPublicPet()` before rendering the profile. The Apply link leads an authenticated User to the application form and takes a Guest through sign-in. |
| **Adoption Application Form** | Displays the current shelter policy and collects the applicant's contact and care information. It submits through `submitApplicationAction()` using React's `useActionState`. Validation errors return to the form. A successful action redirects to the new request. |
| **My Requests** | Lists the User's applications and displays an owned request's status and history. It uses Server Actions to supply requested information and withdraw an application. |
| **Staff Review Workspace** | Shows the application pool and individual applications for authorised shelters. Its forms submit actions such as starting review, requesting information, or selecting an application for a visit. |
| **Public Pet Use Cases** | Provide public list and detail data to the server-rendered pages, as detailed in Figure C.3. |
| **Adoption Server Actions** | Accept the protected form submissions, resolve the actor and delegate to the adoption use cases in Figure C.3. |

The Discover and Detail pages call TypeScript functions on the server when rendering. The adoption forms cross the browser–server boundary through Next.js Server Actions. Both paths run within the same Next.js web application.

## 3. Backend Component Diagram (C4 Level 3)
**Performed by:** Đàng Trung Hiện | **Reviewer:** Phạm Thái Minh | **Editor:** Nguyễn Đức Nguyên

```mermaid
flowchart TB
    subgraph Web["PawLink Web Application [Container] — Backend View"]
        PublicEntry["Public Server Pages and JSON Handlers<br/>[Component group]"]
        PublicUC["Public Pet Use Cases<br/>[Component]"]
        PublicPort["PublicPetReader<br/>[Application port]"]
        PetAdapter["PgPublicPetReader<br/>[PostgreSQL adapter]"]
        ProtectedEntry["Adoption Server Pages and Actions<br/>[Component group]"]
        Identity["Identity and Session Resolution<br/>[Component]"]
        Adoption["Adoption Use Cases<br/>[Component]"]
        Writes["Adoption Persistence and Context Adapters<br/>[Component group]"]

        PublicEntry -->|"Calls public use cases"| PublicUC
        PublicUC -->|"Calls search or findById"| PublicPort
        PublicPort ---|"Implemented by"| PetAdapter
        ProtectedEntry -->|"Resolves actor from session"| Identity
        ProtectedEntry -->|"Calls adoption use cases"| Adoption
        Adoption -->|"Uses repository and context contracts"| Writes
    end

    DB[("PawLink Database<br/>[Container: PostgreSQL]")]
    PetAdapter -->|"Queries public pet data via pg"| DB
    Identity -->|"Reads sessions and staff memberships via pg"| DB
    Writes -->|"Reads or persists adoption data via pg"| DB
```

*Figure C.3. Main backend components for public discovery and protected adoption. The line between `PublicPetReader` and `PgPublicPetReader` shows how the TypeScript port is implemented.*

| Component or port | Responsibility and relationships |
| --- | --- |
| **Public Server Pages and JSON Handlers** | The pages at `/discover` and `/pets/[id]` call the pet use cases to render HTML. `GET /api/pets` and `GET /api/pets/[id]` call those use cases for JSON responses. |
| **Public Pet Use Cases** | `searchPublicPets()` validates catalogue parameters through `parseSearchParams()` and then queries the read port. `getPublicPet()` validates the ID and rechecks public eligibility after the port returns a record. |
| **`PublicPetReader` application port** | Defines the `search()` and `findById()` methods used by the application layer. The use cases depend on this interface. |
| **`PgPublicPetReader` PostgreSQL adapter** | Implements the port. The `publicPetReader()` factory creates the adapter using the shared pool. Its SQL applies `Published` and `Available` to list, count, and detail queries. |
| **Adoption Server Pages and Actions** | Resolve the actor on the server, call adoption queries and commands, and map the result to rendered pages, form feedback, or redirects. |
| **Identity and Session Resolution** | Resolves an actor from the session cookie using `getActor()`. The identity service reads server-side session data and active staff memberships, which provide the shelter scope used by adoption operations. |
| **Adoption Use Cases** | Validate commands and enforce applicant ownership or staff shelter scope. They coordinate application submission, information requests, review, withdrawal, hold and waitlist changes, and adoption-side outcomes. |
| **Adoption Persistence and Context Adapters** | Group the application repository and reader, pet availability, shelter policy reader, and in-app notification publisher. The composition root supplies these dependencies. The write operations share a PostgreSQL transaction where the use case changes multiple records. |

The public screen calls a use case in process. Both the page and its separate JSON endpoint apply the same server-side visibility rules.

For a protected write, `submitApplicationAction()` resolves the actor and passes the form data to `submitApplication()`. The use case validates the applicant and form, rechecks pet eligibility and the policy version, then saves the application, its history event, and the staff notification in one transaction. For staff review, `approveForVisit()` checks the actor's shelter scope and uses row locks before changing the holder, pet availability, and competing applications.

## 4. Implementation Scope
**Performed by:** Đàng Trung Hiện | **Reviewer:** Nguyễn Đức Nguyên | **Editor:** Trịnh Tấn Phát

| Feature | Status in the documented baseline |
| --- | --- |
| **F2 Pet Discovery** | The public read path is backed by PostgreSQL. Both the rendered pages and public JSON handlers use the same pet application layer. |
| **F5 Adoption Application Management (PAW-51)** | Merged in PR #28. The diagrams include its applicant and staff views, session resolution, adoption use cases, and persistence. |
| **F7 Visit and Handover Coordination (PAW-52)** | The commit contains the appointment proposal, design and tasks in OpenSpec, along with the adoption module's `AdoptionOutcomeContract`. The component diagrams cover the implemented F2 and F5 flows. |

We use **PawLink Web Application** and **PawLink Database** for the container names in the Part D handoff.
