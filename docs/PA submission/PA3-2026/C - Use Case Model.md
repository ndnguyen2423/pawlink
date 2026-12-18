# C - Use-Case Model
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

- **Project:** PawLink
- **Group:** Apocalypse
- **Submission:** PA3-2026

## 1. Actors
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

We designed PawLink for people who want to adopt a pet or ask a shelter to take in an animal. Users can follow their requests and arrange visits or handovers. Shelter staff manage pet records and listings, review requests, and confirm visit and handover outcomes.

| Actor | Role |
|---|---|
| Guest | A visitor who has not signed in. Can browse public pet and shelter information, read guidance and AI matching examples, register, or sign in. |
| User | A signed-in person who can use public features, manage a profile, submit and track personal requests, arrange appointments, use AI matching, and view notifications. |
| Shelter Staff | A staff member authorized to manage pet records, listings, policies, requests, and appointments for an assigned shelter. |
| LLM Service | An external supporting actor for UC13. It interprets matching preferences and helps explain results using recorded pet information. |

Guests and signed-in Users share the public viewing features. They are linked directly to those use cases because this model does not require a separate public account role. Staff access is restricted to assigned shelters, and public registration does not create Staff accounts.

**Diagram notation.** Each diagram places its actors outside the PawLink system boundary. Rounded nodes represent use cases, solid lines represent actor associations, and the dashed `«include»` arrow identifies required reused behavior. We divide the model into focused diagrams to make actor responsibilities and associations easy to read.

## 2. Accounts and Notifications
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

### 2.1 Registration and Sign-In
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
    G["Guest"]
    subgraph P1["PawLink — Account Access"]
        UC01(["UC01 Register a User Account"])
        UC02(["UC02 Sign In"])
    end
    S["Shelter Staff"]
    G --- UC01
    G --- UC02
    UC02 --- S
```

### 2.2 Signed-In Accounts and Notifications
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
    U["User"]
    subgraph P2["PawLink — Signed-In Accounts"]
        UC03(["UC03 Sign Out"])
        UC24(["UC24 Manage Personal Profile"])
        UC27(["UC27 View In-App Notifications"])
    end
    S["Shelter Staff"]
    U --- UC03
    U --- UC24
    U --- UC27
    UC03 --- S
    UC27 --- S
```

A Guest can register for a User account. In UC02, a Guest with a User account signs in and continues as a User. Shelter Staff sign in with an account issued separately or through an invitation. Users can access only their own private information, and staff can access only records for their assigned shelter. Both receive in-app notifications about important request and appointment updates.

## 3. Pet Discovery, Shelter Information, and AI Matching
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

### 3.1 Public Discovery and Guidance
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
    G["Guest"]
    subgraph P3["PawLink — Public Discovery"]
        UC04(["UC04 Browse, Search, and Filter Pets"])
        UC05(["UC05 View Pet Details"])
        UC06(["UC06 View Shelter Profile and Policies"])
        UC07(["UC07 Read Adoption Guidance and FAQs"])
    end
    U["User"]
    G --- UC04
    G --- UC05
    G --- UC06
    G --- UC07
    UC04 --- U
    UC05 --- U
    UC06 --- U
    UC07 --- U
```

### 3.2 AI-Powered Matching
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
    U["User"]
    subgraph P4["PawLink — AI Matching"]
        UC13(["UC13 Find Pet Matches with AI"])
    end
    LLM["LLM Service"]
    U --- UC13
    UC13 --- LLM
```

Guests and signed-in Users can browse pet cards, search by keyword, and apply filters. They can open a pet's profile from the results or through a direct link. PawLink shows the pet only when its listing is `Published` and the pet is `Available`. They can also read shelter contact details, locations, and policies. UC07 provides prepared guidance and FAQs about requests, appointments, and handovers. Public guidance may introduce AI matching and show examples, but running UC13 requires a signed-in User.

Signed-in Users can describe the kind of pet they are looking for in UC13. The LLM helps interpret their preferences and explain the matches. PawLink's backend validates the criteria and determines which pets qualify by checking publication, availability, and required criteria. It ranks eligible pets using recorded attributes. The results flag missing information, and PawLink asks for clarification when needed. Users can return to manual search if matching fails. Shelter Staff make adoption decisions.

## 4. Shelter Records and Listing Management
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
    S["Shelter Staff"]
    subgraph P5["PawLink — Shelter Management"]
        UC18(["UC18 Manage Internal Pet Records"])
        UC19(["UC19 Publish or Hide a Pet Listing"])
        UC26(["UC26 Manage Shelter Profile and Policies"])
    end
    S --- UC18
    S --- UC19
    S --- UC26
```

Staff maintain their shelter's contact details and policies, as well as its pet records and photos. They can publish or hide a listing separately from changing the pet's availability. If staff mark a pet on hold as `Not Ready`, PawLink closes all active applications for that pet, records the reason, and cancels any pending or confirmed appointments. Once the pet is eligible again, it can receive new applications. The previous applications remain closed.

## 5. Adoption and Animal Intake
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

### 5.1 Adoption Applications
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
    U["User"]
    subgraph P6["PawLink — Adoption"]
        UC08(["UC08 Submit an Adoption Application"])
        UC09(["UC09 Track Personal Requests"])
        UC10(["UC10 Provide Requested Information"])
        UC11(["UC11 Withdraw an Adoption Application"])
        UC20(["UC20 Review Adoption Applications and Manage Hold and Waitlist"])
        UC22(["UC22 Record Adoption Visit or Handover Outcome"])
    end
    S["Shelter Staff"]
    U --- UC08
    U --- UC09
    U --- UC10
    U --- UC11
    UC20 --- S
    UC22 --- S
```

### 5.2 Animal Intake
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
    U["User"]
    subgraph P7["PawLink — Animal Intake"]
        UC12(["UC12 Submit an Intake Request"])
        UC25(["UC25 Withdraw an Intake Request"])
        UC21(["UC21 Review Intake Requests"])
        UC23(["UC23 Confirm Animal Receipt"])
    end
    S["Shelter Staff"]
    U --- UC12
    U --- UC25
    UC21 --- S
    UC23 --- S
```

Users can also track intake requests (UC09) and provide requested information for them (UC10).

- **Submitting and tracking requests.** Users can apply for a pet with a `Published` listing and `Available` status. Each User can have only one active application for the same pet. In UC12, `Owner Surrender` requires animal and caregiver details and the reason for surrender. `Found Animal` requires when and where the animal was found, identifying details, and its current condition. Users can track their own requests and provide more information when staff ask for it.
- **Reviewing adoption applications (UC20).** Staff can ask for details, reject an application with a reason, or select one application for the mandatory visit. The selected application holds the pet. PawLink marks the pet `On Hold` and moves other active applications to `Waitlisted`. If the selected application ends without a handover and the pet remains eligible, the pet becomes `Available` again and waitlisted applications return to staff review.
- **Recording an adoption visit (UC22).** After the visit takes place, staff mark the appointment `Completed` and record one of three outcomes. A suitable outcome moves the application to `Approved for Handover`. An unsuitable outcome moves it to `Rejected` with a reason. If further review is needed, it stays `Approved for Visit`. Staff can mark a missed confirmed visit as `No-show`. The application status stays the same in that case.
- **Confirming adoption handover (UC22).** Staff can confirm handover after the mandatory visit is complete, the application is `Approved for Handover`, and the physical handover has taken place. PawLink then marks the application `Completed` and the pet `Adopted`, and closes the waitlisted applications.
- **Receiving an animal.** Staff can ask for more information, decline the intake request, or accept it for handover at the shelter. Once staff confirm the physical handover, PawLink marks the request `Received` and creates or links one internal pet record. The pet starts as `Not Ready` with a `Draft` listing.
- **Withdrawing a request.** Users can withdraw their own adoption or intake request while it is active. When a request ends, PawLink cancels any linked appointments that are pending or confirmed and notifies the parties.

## 6. Appointment Coordination
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

### 6.1 Proposing and Rescheduling Appointments
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
    U["User"]
    subgraph P8["PawLink — Appointment Proposals"]
        UC16(["UC16 Propose a Different Time"])
        UC14(["UC14 Propose an Appointment"])
    end
    S["Shelter Staff"]
    U --- UC16
    U --- UC14
    UC16 --- S
    UC14 --- S
    UC16 -.->|"«include»"| UC14
```

### 6.2 Responding to and Cancelling Appointments
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
    U["User"]
    subgraph P9["PawLink — Appointment Responses"]
        UC15(["UC15 Confirm or Decline an Appointment Proposal"])
        UC17(["UC17 Cancel an Appointment"])
    end
    S["Shelter Staff"]
    U --- UC15
    U --- UC17
    UC15 --- S
    UC17 --- S
```

Users and staff can propose a time for an `Adoption Visit`, `Adoption Handover`, or `Intake Handover` once the request reaches the relevant stage. The recipient can confirm or decline a pending proposal. Either party can cancel a pending or confirmed appointment.

The recipient of a pending proposal can suggest another time, and either party can request a new time for a confirmed appointment. UC16 `«include»` UC14 because every reschedule reuses the required proposal behavior: checking the new time, creating a `Pending Confirmation` appointment, and notifying the other party. UC16 also ends the previous appointment: a pending proposal becomes `Declined`, while a confirmed appointment becomes `Cancelled` as soon as the replacement is created. PawLink preserves both appointments in the history and applies the changes consistently so that an old confirmed slot is not kept active. If the replacement is declined, the previous appointment is not restored; the parties must submit another proposal. A cancellation or no-show alone does not change the related request's status.

## 7. Use Cases by Product Feature
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

| Vision feature | Use cases | Functional coverage |
|---|---|---|
| F1 Authentication and Role-Based Access Control | UC01, UC02, UC03, UC24 and all private use cases | Register, sign in or out, and manage a personal profile. Private actions are limited to the User's own data or the staff member's assigned shelter. |
| F2 Pet Discovery | UC04, UC05 | Browse cards, search, filter, and view eligible pet profiles and photos. |
| F3 Shelter Profiles and Adoption Policies | UC06, UC26 | View and maintain shelter contact information, location, and adoption or intake policies. |
| F4 Shelter Listing Management | UC18, UC19 | Maintain internal records, photos, and availability. Publish or hide listings separately. |
| F5 Adoption Application Management | UC08, UC09, UC10, UC11, UC20, UC22, UC27 | Submit, track, supplement, review, hold or waitlist, withdraw, record outcomes, and receive private updates. |
| F6 Animal Intake and Surrender | UC09, UC10, UC12, UC21, UC23, UC25, UC27 | Request owner surrender or found animal intake, track or supply details, review, withdraw, and confirm actual receipt. |
| F7 Visit and Handover Coordination | UC14–UC17, UC22, UC23, UC27 | Coordinate all three appointment types, record outcomes, and view changes through in-app updates. |
| F8 AI-Powered Pet Matching | UC13, UC04, UC05 | Interpret preferences, recommend eligible pets with grounded explanations, and allow manual browsing. |
| F9 Adoption Guidance and FAQs | UC07, UC06 | Read prepared adoption and intake guidance, FAQs, and shelter-specific policies. |

## 8. Use-Case Index
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

| ID | Use case | Actors |
|---|---|---|
| UC01 | Register a User Account | Guest |
| UC02 | Sign In | Guest (User account), Shelter Staff |
| UC03 | Sign Out | User, Shelter Staff |
| UC04 | Browse, Search, and Filter Pets | Guest, User |
| UC05 | View Pet Details | Guest, User |
| UC06 | View Shelter Profile and Policies | Guest, User |
| UC07 | Read Adoption Guidance and FAQs | Guest, User |
| UC08 | Submit an Adoption Application | User |
| UC09 | Track Personal Requests | User |
| UC10 | Provide Requested Information | User |
| UC11 | Withdraw an Adoption Application | User |
| UC12 | Submit an Intake Request | User |
| UC13 | Find Pet Matches with AI | User, LLM Service (supporting actor) |
| UC14 | Propose an Appointment | User, Shelter Staff |
| UC15 | Confirm or Decline an Appointment Proposal | User, Shelter Staff |
| UC16 | Propose a Different Time | User, Shelter Staff |
| UC17 | Cancel an Appointment | User, Shelter Staff |
| UC18 | Manage Internal Pet Records | Shelter Staff |
| UC19 | Publish or Hide a Pet Listing | Shelter Staff |
| UC20 | Review Adoption Applications and Manage Hold and Waitlist | Shelter Staff |
| UC21 | Review Intake Requests | Shelter Staff |
| UC22 | Record Adoption Visit or Handover Outcome | Shelter Staff |
| UC23 | Confirm Animal Receipt | Shelter Staff |
| UC24 | Manage Personal Profile | User |
| UC25 | Withdraw an Intake Request | User |
| UC26 | Manage Shelter Profile and Policies | Shelter Staff |
| UC27 | View In-App Notifications | User, Shelter Staff |
