# B - Vision Document
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Project:** PawLink  
**Group:** Apocalypse  
**Version:** PA3 revision

## 1. Introduction
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

### 1.1 Purpose
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

In PA1, our team introduced PawLink as a website that connects people who want to adopt a pet, or need help finding shelter care for an animal, with participating shelters. For PA2, we use this Vision Document to explain that idea more clearly: the problem we want to solve, who will use PawLink, the main features we plan to build, and the quality we expect from the first version.

This document gives our team a common reference for designing screens, writing specifications, and developing features.

### 1.2 References
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

We use the following references to develop the vision for PawLink:

1. **PawLink - Luồng Đồ Án.md (approved business baseline).** This is our approved source for product scope, actors, business rules, workflows, and acceptance criteria.
2. **PawLink Core Business & Use Case Specification, version 2.0 (updated 5 November 2026).** This elaborates the approved baseline and records the approved D1-D8 decisions and 27 use cases; we apply those decisions as approved updates where relevant.
3. **PawLink - PA1 Part B: Project Proposal.** This records the original product proposal and feature rationale.
4. **PawLink - PA1 Part C: Existing App Survey (23 October 2026).** We use our observations of [PetMatch](https://petmatch.vn/en), [Hanoi Pet Adoption](https://hanoipetadoption.com/vi/nhan-nuoi), and [Sân Nhà Nhiều Chó](https://sannhanhieucho.com/collections/all) when discussing existing solutions and design choices.
5. **PawLink - PA1 Part D: Team Contract.** This records the technology and development approach proposed by our team.
6. **PA2-2026 and PA3-2026 Assignment Descriptions.** PA2 provides the original Vision structure. PA3 defines the revision and submission requirements.

## 2. Positioning
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

### 2.1 Problem Statement
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

From our PA1 survey, our team noticed that finding a pet is only one part of adoption. Users also need to understand shelter rules, submit information, know what happens to their application, and arrange an in-person visit. Shelters need to manage those steps while keeping pet availability accurate. We also want a clear process for people requesting intake for an animal they own or have found.

| Element | Description |
|---|---|
| **The problem of** | Pet discovery, adoption applications, animal intake requests, and appointments are often handled through separate steps or communication channels, making the overall process difficult to follow. |
| **Affects** | People seeking to adopt pets, owners or finders requesting animal intake, and shelter staff or volunteers. |
| **The impact of which is** | Users may not know their current status or next step, while shelters have to keep requests, appointments, and pet availability consistent. |
| **A successful solution would be** | One web platform where eligible pets can be found, requests can be submitted and tracked, and shelters can review decisions and coordinate visits or handovers in an organised way. |

### 2.2 Product Position Statement
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

| Element | Description |
|---|---|
| **For** | People who want to adopt a pet or request shelter intake for an animal, as well as participating shelters. |
| **Who** | Need reliable pet information and a clear way to follow applications, intake requests, and appointments. |
| **The product name** | PawLink is a responsive web application for pet adoption and shelter intake. |
| **That** | Brings pet discovery, shelter information, request tracking, appointment coordination, and AI-supported pet matching together. |
| **Unlike** | The individual public journeys we examined in PA1, where adoption may continue in a separate mobile app or through volunteer contact and manual follow-up. |
| **Our product** | Aims to keep these steps in one responsive website while letting shelter staff control pet records, application decisions, and handover confirmation. |

## 3. Stakeholder and User Descriptions
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

### 3.1 Stakeholder Summary
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

| Stakeholder | What they care about | What PawLink should provide |
|---|---|---|
| Prospective adopters | Finding a suitable pet and knowing what to do next. | Clear profiles, adoption guidance, application tracking, and visit coordination. |
| Owners or finders of animals | Contacting a shelter and receiving a clear answer to an intake request. | Owner Surrender and Found Animal requests with a visible status and handover steps. |
| Participating shelters and their staff | Maintaining reliable animal records and handling requests responsibly. | Shelter-specific records, publication controls, review tools, and appointment history. |
| PawLink development team | Building a useful product within the course timeline. | A shared scope and clear rules to guide implementation and testing. |
| Instructors and TAs | Checking that the project is realistic and meets course requirements. | A traceable vision that can be refined in later PAs. |

The needs described here are based on our PA1 proposal and app survey.

### 3.2 User Summary
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

PawLink has two main user roles: **User** and **Shelter Staff**. **Visitors** can also browse public information as **Guests** without signing in.

| Type | Main activities |
|---|---|
| **Guest** | Browse publicly available pets, read shelter profiles and policies, view prepared guidance and FAQs, and see an AI matching introduction or example. A Guest must sign in to run real AI matching. |
| **User** | Register and sign in; manage their own profile; submit, track, and provide requested information for their own requests; withdraw active Adoption Applications or pre-Received Intake Requests; coordinate appointments; use AI matching; and view private in-app notifications. |
| **Shelter Staff** | Maintain records and listings belonging to their shelter, review requests, handle appointments, record visit or handover outcomes, and view in-app notifications for their authorised shelter. |

A User can access only their own private requests. Shelter Staff can manage only the shelter they are authorised to work with, and public registration cannot grant staff privileges.

### 3.3 User Environment
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

PawLink is planned as a responsive website for desktop and mobile browsers. People may use it on Windows, macOS, Linux, Android, or iOS, so the catalogue, forms, and request statuses need to work on both large and small screens. A native mobile app is not part of our first version.

Most users will visit occasionally to look for pets or check an application. Shelter Staff may use the system more regularly to update pet information and respond to requests. In-person visits and handovers still happen outside the website; PawLink only helps organise and record them.

### 3.4 Key Stakeholder and User Needs
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

| ID | Need | How we plan to address it |
|---|---|---|
| N1 | Find pets that can actually be adopted. | Show only listings that are `Published` and pets that are `Available`. |
| N2 | Understand a shelter's requirements before applying. | Display shelter profiles, policies, and prepared adoption guidance. |
| N3 | Follow request progress without repeatedly asking for updates. | Give each User a private request history, current status, and in-app notifications about key changes. |
| N4 | Avoid two applicants being promised the same pet. | Allow only one application to hold a pet at a time. |
| N5 | Arrange visits and handovers clearly. | Manage appointments separately from application decisions. |
| N6 | Ask a shelter to receive an animal. | Support `Owner Surrender` and `Found Animal` intake requests. |
| N7 | Search using personal preferences or living conditions. | Use natural-language AI matching based on recorded pet data. |
| N8 | Let staff manage animals that are not yet ready for adoption. | Separate internal pet records from public listings. |
| N9 | Keep personal requests private and retain control over an active application. | Enforce ownership checks and allow withdrawal from every non-terminal adoption status. |

### 3.5 Alternatives and Competition
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

Our PA1 survey covered three adoption-related websites in Vietnam. We looked at what a visitor could see: pet catalogues, profiles, filters, adoption guidance, and the steps leading to an enquiry or application.

| Platform surveyed | What we learned from its public pages | What we want to apply to PawLink |
|---|---|---|
| **PetMatch** | Clear photo-based cards and pet details; the adoption journey shown in our survey continues in a mobile application. | Keep attractive, easy-to-scan cards but allow users to continue the planned PawLink process on the website. |
| **Hanoi Pet Adoption** | Adoption conditions and a five-step process are presented, beginning with finding a pet and then contacting a volunteer. | Show shelter policies and expectations before an application is submitted. |
| **Sân Nhà Nhiều Chó** | Detailed filters, health information, adoption status, and animal stories help users understand each pet. | Show relevant recorded attributes and clearly distinguish animals ready for adoption. |

PawLink will bring discovery, adoption applications, animal intake, appointments, and status tracking into one responsive website, supported by AI matching. Our comparison covers the public flows observed in PA1; features not visible in those flows may still exist internally.

## 4. Product Overview
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

### 4.1 Product Perspective
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

PawLink is a web platform shared by participating shelters. Each shelter has its own profile, policies, pet records, public listings, and authorised staff. Visitors can read public information, while signed-in Users and Shelter Staff have separate dashboards for the tasks they are allowed to perform.

For development, our PA1 Team Contract proposed **React/Next.js, TypeScript, PostgreSQL, and Docker Compose**, organised as a modular monolith. Business rules will be kept in domain and application modules, with backend checks for permissions, pet availability, and request transitions.

### 4.2 Scope of the First Version
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

We plan to include the nine features described in Section 5. The first version focuses on the full journey: discovering a pet, sending an application, receiving a shelter decision, organising a mandatory visit, and recording the eventual handover. It also covers shelter intake requests, from submitting animal information to confirming physical receipt.

To keep the project manageable, we are **not** planning native mobile apps, online payments, emergency animal pickup, or automatic AI decisions. We also do not plan a separate FAQ chatbot. The first version includes a private in-app Notification Center for signed-in Users and authorised Shelter Staff. It reports key request status changes, information requests, Hold/Waitlist changes, appointment events, and handover confirmation within each actor's permitted scope; email notifications are outside the MVP.

### 4.3 Assumptions and Dependencies
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

Our plan assumes shelters will provide and update basic pet details, their policies, and the outcomes of visits or handovers. We also assume that the team can prepare authorised Shelter Staff accounts and enough fictional data to demonstrate the workflows. The quality of pet information affects both discovery and AI matching, so important missing attributes must remain clearly marked as unknown.

The application depends on its database, image storage, and a working web deployment. The AI-matching feature additionally depends on access to an LLM service, so basic search and filters must remain available when that service is slow or unavailable. Real-life adoption and intake decisions will always depend on shelter staff; an appointment on the website is not proof that an animal has been handed over.

## 5. Product Features
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Phạm Thái Minh

Based on our PA1 proposal, PawLink will include nine main features that support pet adoption, animal intake, shelter management, and AI-powered pet matching.

### 5.1 F1 - Authentication and Role-Based Access Control
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Use-case coverage:** UC01–UC03, UC24, and all private use cases.

Users can register, sign in, and sign out, while Shelter Staff accounts are prepared or issued through invitations. Signed-in Users can view and update their own profile. Guests can browse public information, but submitting or managing private requests requires an account. Each User can access only their own requests, staff permissions are limited to their assigned shelter, and public registration cannot grant staff privileges.

### 5.2 F2 - Pet Discovery
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Use-case coverage:** UC04–UC05.

Visitors can browse pet cards, search by keywords, use filters, and open detailed profiles with photos and recorded pet information. A pet will only appear as an adoption candidate when its listing is `Published` and its availability is `Available`. Pets that are on hold, adopted, not ready, or unpublished will not appear in public search or AI matching, although an existing applicant can still track their own request privately. This reduces confusion when users choose which pet to apply for.

For the PA3 implementation, the API and public detail page enforce the same eligibility rule as the catalogue. Missing or ineligible listings receive the same unavailable response. The demo build is seeded with fictional catalogue data. Links to sign-in, application entry, and shelter profiles show intended navigation and lead to placeholders in this build.

### 5.3 F3 - Shelter Profiles and Adoption Policies
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Use-case coverage:** UC06, UC26.

Each shelter has a public profile with its contact details, location, and relevant adoption or intake policies. Users can read these details before deciding whether to submit a request. Important conditions, such as a required visit or information the applicant must provide, should be easy to find. This helps users prepare and avoids unnecessary back-and-forth with staff.

### 5.4 F4 - Shelter Listing Management
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Use-case coverage:** UC18–UC19.

Shelter Staff can create and update internal pet records, including photos and other known attributes. They can choose when a pet's public listing should be published or hidden, separately from whether the pet is available for adoption. For example, an animal newly received through intake should not appear as adoptable until staff confirm it is ready and publish an eligible listing. This gives shelters control over the information shown to visitors.

### 5.5 F5 - Adoption Application Management
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Use-case coverage:** UC08–UC11, UC20, UC22, UC27.

A signed-in User can apply for an eligible pet, view the application's progress, and provide extra information when the shelter asks for it. Shelter Staff select one application to proceed to the visit stage, place the pet on hold, and move other active applications to the waitlist. Users can withdraw from any non-terminal status, which cancels linked `Pending Confirmation` or `Confirmed` appointments; if their application holds the pet, an eligible pet is released and waitlisted applications return to staff review. After the mandatory visit and staff confirmation of physical adoption handover, the application is completed, the pet becomes `Adopted`, and competing applications are closed. This gives users a clear view of their progress and helps staff avoid conflicting adoption commitments.

### 5.6 F6 - Animal Intake and Surrender
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Use-case coverage:** UC09–UC10, UC12, UC21, UC23, UC25, UC27.

A signed-in User can submit and track an `Owner Surrender` or `Found Animal` intake request. Shelter Staff can ask for more details, decline it, or accept it for an in-person handover at the shelter; acceptance does not mean the animal has arrived. Before the request reaches `Received`, the User may withdraw it; withdrawal cancels linked `Pending Confirmation` or `Confirmed` appointments and creates no Pet Record. Only after staff confirm physical receipt does the system create or link an internal Pet Record, which starts as `Not Ready` with a `Draft` listing. This keeps accepted requests separate from animals received and from public adoption listings.

### 5.7 F7 - Visit and Handover Coordination
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Use-case coverage:** UC14–UC17, UC22–UC23, UC27.

PawLink helps Users and Shelter Staff propose, confirm, decline, reschedule, or cancel the three appointment types linked to adoption or intake requests: `Adoption Visit`, `Adoption Handover`, and `Intake Handover`. Either party can cancel an appointment in `Pending Confirmation` or `Confirmed`; when a `Confirmed` appointment is rescheduled, the old one is cancelled as its replacement is created, and the new appointment starts as `Pending Confirmation` while the old record remains in history. Cancelling, declining, or recording a no-show does not change the request; ending a request cancels its remaining `Pending Confirmation` or `Confirmed` appointments. In-app notifications let Users and Shelter Staff follow key request and appointment changes, including information requests, status changes, Hold/Waitlist changes, and handover confirmation; email is outside the MVP. Keeping appointment records separate from request decisions helps both sides coordinate without treating an appointment change as a decision on the request.

### 5.8 F8 - AI-Powered Pet Matching
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Use-case coverage:** UC13, UC04, UC05.

A signed-in User can describe their home, preferences, and ability to care for a pet in everyday language; Guests can view an introduction and example but must sign in to run a real AI match. An LLM helps turn that description into matching criteria, while the backend checks the criteria, filters for `Published` and `Available` pets, and ranks eligible candidates using recorded pet attributes. PawLink should explain why a pet is suggested and point out missing information instead of inventing facts. The feature is meant to help users discover possible matches, not to approve or reject their applications.

### 5.9 F9 - Adoption Guidance and FAQs
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

**Use-case coverage:** UC07, UC06.

PawLink provides straightforward guidance on choosing a pet, preparing an application, attending a visit, and completing a handover. It also explains the intake request process and common questions about request statuses or appointments. Where a shelter has its own rules, the guidance directs users to that shelter's published policies. We plan to use prepared content and FAQs rather than developing a separate AI chatbot for this feature.

### 5.10 Workflow 1 - Pet Adoption
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Phạm Thái Minh

The adoption process begins with finding an available pet and continues through application review, a mandatory visit, and the final handover.

```mermaid
flowchart TD
    A[Browse eligible pets and read shelter policy] --> B[Sign in and submit application]
    B --> C{Pet still Published and Available?}
    C -->|No| D[Show updated availability]
    C -->|Yes| E[Staff reviews application]
    E -->|Need information| F[User adds information]
    F --> E
    E -->|Reject| G[Rejected; notify user]
    E -->|Select for visit| H{Can this application acquire the pet hold?}
    H -->|No; another request holds pet| I[Refresh status; keep application for staff review]
    I -->|Pet becomes available again| E
    H -->|Yes| J[Approved for Visit; pet On Hold; other active applications Waitlisted]
    J --> K[Arrange and complete mandatory Adoption Visit]
    K --> L{Staff decision after visit}
    L -->|Continue| M[Approved for Handover]
    L -->|Reject or close| N[End application and cancel active appointments]
    M --> O[Arrange Adoption Handover]
    O --> P[Physical handover and staff confirmation]
    P --> Q[Application Completed; pet Adopted; competing applications Closed]
    E -.->|User may withdraw while application is active| W[User withdraws application]
    J -.-> W
    M -.-> W
    W --> X[Application Withdrawn; cancel Pending Confirmation and Confirmed appointments]
    X --> Y{Was this application holding the pet?}
    Y -->|No| Z[Keep pet and other applications unchanged]
    Y -->|Yes| R{After releasing the hold, is pet still suitable for adoption?}
    N --> R
    R -->|Yes| S[Set pet Available; return waitlisted applications to staff review]
    R -->|No| T[Keep pet unavailable; close waitlisted applications with reason]
```

Users can withdraw from every non-terminal stage, including while waitlisted or approved for a visit or handover. Withdrawal cancels all linked `Pending Confirmation` or `Confirmed` appointments. If the application holds the pet, staff recheck whether the pet is still suitable for adoption before it returns to `Available`; waitlisted applications return to review, without automatic approval. Otherwise, the pet and other applications remain unchanged. `Rejected`, `Closed`, `Withdrawn`, and `Completed` are terminal statuses.

A cancelled appointment or no-show does not automatically end the application. The parties can arrange another appointment, and staff must record a separate decision if the request cannot continue. Any shelter policy on late withdrawal must be disclosed before submission and cannot block withdrawal in the system.

### 5.11 Workflow 2 - Animal Intake
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Phạm Thái Minh

An accepted intake request allows the parties to arrange a handover at the shelter. The animal is recorded as received only after staff confirm the physical handover.

```mermaid
flowchart TD
    A[Read shelter intake policy] --> B[Sign in; choose Owner Surrender or Found Animal]
    B --> C[Submit animal details and circumstances]
    C --> D[Staff reviews request]
    C -.->|User withdraws before Received| W[Request Withdrawn; cancel linked Pending Confirmation or Confirmed appointments; no Pet Record]
    D -->|Need more information| E[User adds information]
    D -.-> W
    E -.-> W
    E --> D
    D -->|Decline request| F[Request Declined; notify user]
    D -->|Accept for handover| G[Accepted for Handover; arrange Intake Handover at shelter]
    G -.-> W
    G --> H{Appointment confirmed?}
    H -->|No; decline or propose new time| G
    H -->|Yes| I{Physical handover completed?}
    I -->|No; cancel, no-show, or reschedule| G
    I -->|Yes; staff confirms receipt| J[Request Received; create internal pet record]
    J --> K[Staff assesses animal and prepares listing]
    K --> L{Listing Published and pet Available?}
    L -->|No| M[Not shown in public discovery]
    L -->|Yes| N[May appear in public discovery]
```

An Intake Request can be withdrawn by its User while it is `Submitted`, `Under Review`, `Needs Information`, or `Accepted for Handover`. Withdrawal sets the request to `Withdrawn`, cancels linked `Pending Confirmation` or `Confirmed` appointments, and creates no Pet Record. The appointment record and the Intake Request have separate statuses; the animal is never marked as `Received` merely because a handover time was confirmed or has passed.

## 6. Non-Functional Requirements
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Nguyễn Đức Nguyên

The following requirements guide development and testing of the first version. Performance figures are initial targets that we will review using results from our test environment.

### 6.1 Security and Data Integrity
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Nguyễn Đức Nguyên

| ID | Requirement | How we can check it |
|---|---|---|
| NFR-01 | Protected actions must reject all tested requests from unauthenticated users, other applicants, or staff of another shelter. | Try guest access, guessed request IDs, cross-user access, and cross-shelter access. |
| NFR-02 | Public listings, direct pet-detail access, and AI results must never return an animal unless it is both `Published` and `Available`. | Test each publication and availability combination. |
| NFR-03 | Two staff actions made at the same time must not create two active holders for one pet. | Run concurrent hold tests and check the saved state. |
| NFR-04 | An adoption or intake request must not be completed by a scheduled appointment alone; physical handover requires authorised staff confirmation. | Test attempted completion without a confirmed physical handover. |
| NFR-05 | Passwords must be securely hashed; deployed traffic must use HTTPS; credentials and API keys must not appear in source code or logs. | Review authentication, repository content, and deployment settings. |

### 6.2 Performance and Reliability
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Nguyễn Đức Nguyên

The initial load test will use 10 concurrent users, 500 pet records, and 1,000 adoption or intake requests over ten minutes after warm-up. Users will alternate between browsing pets, reading their dashboard, and submitting valid request or appointment actions, with a two-second pause between actions. The team will record the data set, test script, hardware, and network conditions for comparison across builds.

| ID | Requirement | How we can check it |
|---|---|---|
| NFR-06 | At least 95% of ordinary, non-AI API requests should finish within 2 seconds during the load test described above. | Record response times, unexpected errors, and the hardware used. |
| NFR-07 | Main catalogue and pet-detail content should appear within 3 seconds on a 10 Mbps connection in at least 9 of 10 test loads. | Use browser measurements with a fixed test device and data set. |
| NFR-08 | If the AI service does not respond within 20 seconds, PawLink should show a clear message and still allow manual search. | Simulate a slow or unavailable AI service. |
| NFR-09 | Repeating an intake receipt or adoption completion action must not create duplicate animal records or duplicate completed requests. | Repeat the same action and inspect the database. |

### 6.3 Platform and Usability
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Nguyễn Đức Nguyên

| ID | Requirement | How we can check it |
|---|---|---|
| NFR-10 | Core pages must work at viewport widths of 360 px and 1280 px without hiding essential actions or causing horizontal page scrolling. | Check catalogue, forms, dashboards, and appointment pages at both sizes. |
| NFR-11 | Main user journeys must work in the browser versions selected for Chrome, Edge, Android Chrome, and iOS Safari. | Run the same basic scenarios in each documented browser. |
| NFR-12 | Forms must have clear labels and error messages; essential actions must be keyboard-accessible, and status must not depend on colour alone. | Complete the core forms with a keyboard and inspect error and status displays. |

### 6.4 AI Matching Quality and Testing
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Nguyễn Đức Nguyên

For the 20 clear matching examples, the team will record the expected species, other required constraints, preferences, and pet facts before running the test. An extraction counts as correct when it captures every explicit required constraint without adding a contradictory one. Ambiguous prompts will be tested separately and will not be counted among the 20 clear examples; the system should ask for clarification rather than guess. The team will check recommendations and explanations against the same fixed pet records.

| ID | Requirement | How we can check it |
|---|---|---|
| NFR-13 | In 20 clear matching examples, at least 18 must extract the required user constraints correctly. Every returned pet must satisfy verified required constraints and the publication and availability rules; explanations must contain no invented facts and must identify important unknowns. | Compare AI results with known pet records and expected criteria. |
| NFR-14 | AI-matching requests must not send applicant contact details, passwords, or private application information to the LLM provider. | Inspect the data sent by the backend in representative test cases. |
| NFR-15 | The team must have automated checks for permission boundaries, pet availability, single-pet holds, withdrawal from every non-terminal adoption status, appointment independence, completion of the mandatory Adoption Visit before Adoption Handover, and physical handover rules before the final demonstration. | Run the test suite and review the results with another team member. |

### 6.5 Standards and Development Conventions
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Nguyễn Đức Nguyên

The team will use TypeScript consistently and follow agreed naming, formatting, and linting conventions. Domain and application modules will contain the business rules, keeping them separate from Next.js pages and route handlers. Changes must pass the agreed type checks and automated tests and receive review from at least one other member before merging.

The interface will use semantic HTML, labeled form controls, and consistent status names. Project documentation will use Markdown and Mermaid so the team can maintain it alongside the source code.
