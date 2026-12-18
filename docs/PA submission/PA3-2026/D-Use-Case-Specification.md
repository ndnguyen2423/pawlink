# D - Use-Case Specification
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**PawLink | Apocalypse (Group 11) | PA3-2026**

The specifications cover UC01–UC27 from the six use-case diagrams in *PawLink Core Business & Use Case Specification*, v2.0, dated 5 November 2026. UC IDs and the D1–D8 decisions follow that baseline. NFR IDs are retained from the PA2 Vision baseline and appear in the submitted PA3 revision. The prototype screens extend the [PawLink website](https://pawlink.opuslace.dev/) with use-case screens and fictional data. Screenshot files are listed by screen ID under each use case and stored in the accompanying screens folder. Labels S1 and S2 identify the starting and resulting screens, while A1 onward identify alternatives.

## Shared interaction rules
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

- PawLink checks current session, role, ownership, shelter scope and current record state on the server. If a protected session expires, the actor must sign in again and reopen the current state. An access denial reveals no private records.
- A failed read offers a retry or return. A failed or stale save preserves the last saved state. After an uncertain response, reload the saved state before retrying so a recorded action is not repeated.
- Protected writes validate input, permitted transitions and current links. Auditable decisions preserve actor, time and required reasons. Notifications go only to eligible recipients.
- The prototype represents shared session, access and retry screens through the “Shared states” group. Case-specific alternatives are shown with their own specifications. UI labels and sample field values illustrate design choices. Detailed formats, scheduling policy, notification lifecycle, policy versioning and ranking parameters follow open items OP01–OP07 in the baseline.

## Use-case index
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Access and account**

- [UC01 — Register an Account](#uc01)
- [UC02 — Sign In](#uc02)
- [UC03 — Sign Out](#uc03)
- [UC24 — Manage Personal Profile](#uc24)

**Public discovery and guidance**

- [UC04 — Browse, Search and Filter Pets](#uc04)
- [UC05 — View Pet Details](#uc05)
- [UC06 — View Shelter Profile and Policies](#uc06)
- [UC07 — Read Guidance and FAQs](#uc07)
- [UC13 — Find Pet Matches with AI](#uc13)

**Adoption and personal requests**

- [UC08 — Submit an Adoption Application](#uc08)
- [UC09 — Track Personal Requests](#uc09)
- [UC10 — Supply Requested Information](#uc10)
- [UC11 — Withdraw an Adoption Application](#uc11)
- [UC20 — Review Adoption Applications and Manage Hold/Waitlist](#uc20)
- [UC22 — Record Adoption Visit or Handover Outcome](#uc22)

**Animal intake**

- [UC12 — Submit an Intake Request](#uc12)
- [UC21 — Review an Intake Request](#uc21)
- [UC23 — Confirm Animal Received](#uc23)
- [UC25 — Withdraw an Intake Request](#uc25)

**Appointment coordination**

- [UC14 — Propose an Appointment](#uc14)
- [UC15 — Confirm or Decline an Appointment](#uc15)
- [UC16 — Propose a Different Appointment Time](#uc16)
- [UC17 — Cancel an Appointment](#uc17)

**Shelter records and notifications**

- [UC18 — Manage an Internal Pet Record](#uc18)
- [UC19 — Publish or Hide a Public Listing](#uc19)
- [UC26 — Manage Shelter Profile and Policies](#uc26)
- [UC27 — View In-App Notifications](#uc27)

## Access and account
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

<a id="uc01"></a>

### UC01 — Register an Account
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** Guest

**Description** Create a standard PawLink user account through public registration.

**Preconditions** The visitor is signed out and can access the registration page.

**Basic flow**

1. The guest opens the registration page and enters the required account details.
2. The guest submits the form. PawLink validates required fields and checks identity uniqueness.
3. PawLink creates the User account and offers the sign-in screen.

**Alternative flows**

1. **A1 — Missing or invalid fields (step 2).** PawLink marks the fields that need correction and leaves the account uncreated. The guest can edit and resubmit. Screen `UC01-A1`.
2. **A2 — Identity already registered (step 2).** PawLink displays an appropriate account-exists message and offers sign-in. It creates no duplicate account. Screen `UC01-A2`.
3. **A3 — Unsupported staff role (step 2).** If a request supplies a staff role, PawLink rejects the unsupported registration input. Staff access requires separate provisioning. Screen `UC01-A3`.

**Postconditions** Success: One new User account exists. Rejected or cancelled registration creates no account.

**Special requirements** BR01, BR13, NFR-05. Validate identity uniqueness on the server and assign only the User role. Staff accounts are provisioned separately.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC01-S1 Entry screen / UC01-S2 Main result · `screens/uc01-01.png`

![uc01-01](screens/uc01-01.png)

- UC01-A1 Missing or invalid fields / UC01-A2 Identity already registered · `screens/uc01-02.png`

![uc01-02](screens/uc01-02.png)

- UC01-A3 Unsupported staff role · `screens/uc01-03.png`

![uc01-03](screens/uc01-03.png)


<a id="uc02"></a>

### UC02 — Sign In
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** Guest / Shelter Staff

**Description** Start an authenticated session for an existing User or a provisioned Shelter Staff account.

**Preconditions** The actor is signed out and has an existing account.

**Basic flow**

1. The actor opens sign-in, enters their credentials and submits.
2. PawLink verifies the credentials and account status, then resolves the role and authorised shelter scope if applicable.
3. PawLink creates a session and routes a User to their dashboard or Staff to their authorised shelter workspace.

**Alternative flows**

1. **A1 — Credentials fail or account is unavailable (step 2).** PawLink shows a generic sign-in error for incorrect credentials or an unusable account and offers retry. Screen `UC02-A1`.
2. **A2 — Shelter Staff signs in (step 3).** PawLink routes the session to the authorised shelter workspace. If staff authorisation is unavailable, it withholds access to the workspace. Screen `UC02-A2`.
3. **A3 — Staff scope unavailable (step 3).** The actor sees a workspace access message when no authorised shelter can be resolved. No shelter data is returned. Screen `UC02-A3`.

**Postconditions** Success: The session reflects the account's role and assigned shelter scope. Failure creates no session.

**Special requirements** BR01, NFR-01, NFR-05. Keep login errors generic and enforce scope on the server on subsequent requests.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC02-S1 Entry screen / UC02-S2 Main result · `screens/uc02-01.png`

![uc02-01](screens/uc02-01.png)

- UC02-A1 Credentials fail or account is unavailable / UC02-A2 Shelter Staff signs in · `screens/uc02-02.png`

![uc02-02](screens/uc02-02.png)

- UC02-A3 Staff scope unavailable · `screens/uc02-03.png`

![uc02-03](screens/uc02-03.png)


<a id="uc03"></a>

### UC03 — Sign Out
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** User / Shelter Staff

**Description** End the active session on the current device.

**Preconditions** The actor is signed in or has an expired session in an open workspace.

**Basic flow**

1. The actor opens the account menu and chooses Sign out.
2. PawLink invalidates the active session and clears the browser's session credential.
3. PawLink routes to the public site. Opening a protected link asks the actor to sign in.

**Alternative flows**

1. **A1 — Session already expired (step 2).** PawLink clears stale browser session data and routes to the sign-in or public page. Access remains closed. Screen `UC03-A1`.

**Postconditions** The old session cannot access protected resources. The public site remains available.

**Special requirements** BR01, NFR-01. Enforce session invalidation and prevent back navigation from restoring private access.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC03-S1 Entry screen / UC03-S2 Main result · `screens/uc03-01.png`

![uc03-01](screens/uc03-01.png)

- UC03-A1 Session already expired · `screens/uc03-02.png`

![uc03-02](screens/uc03-02.png)


<a id="uc24"></a>

### UC24 — Manage Personal Profile
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** User

**Description** View and update editable personal information in the signed-in User's own account.

**Preconditions** The User is signed in.

**Basic flow**

1. The User opens their profile and sees editable personal fields.
2. The User updates the permitted fields and saves.
3. PawLink verifies ownership and validates the changes, persists them and confirms success.

**Alternative flows**

1. **A1 — Field invalid or protected (step 3).** PawLink rejects invalid or unsupported edits and displays corrections. Saved details remain intact. Screen `UC24-A1`.
2. **A2 — Profile belongs to someone else (step 3).** PawLink denies access without returning personal data and offers the actor's own profile. Screen `UC24-A2`.

**Postconditions** Success: The permitted profile fields are saved. Existing submitted request data remains as originally recorded.

**Special requirements** BR01, BR13, NFR-01, NFR-12. Profile field formats are a design detail under OP01.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC24-S1 Entry screen / UC24-S2 Main result · `screens/uc24-01.png`

![uc24-01](screens/uc24-01.png)

- UC24-A1 Field invalid or protected / UC24-A2 Profile belongs to someone else · `screens/uc24-02.png`

![uc24-02](screens/uc24-02.png)


## Public discovery and guidance
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

<a id="uc04"></a>

### UC04 — Browse, Search and Filter Pets
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** Guest / User

**Description** Find pets that are publicly available for adoption.

**Preconditions** The public catalogue is accessible. Sign-in is optional.

**Basic flow**

1. The actor opens Discover and views the public catalogue.
2. The actor enters keywords or chooses filters such as species, age and size.
3. PawLink restricts results to Published and Available pets, then applies search and filters.
4. The actor reviews results and can open a pet detail (UC05).

**Alternative flows**

1. **A1 — No results (step 3).** PawLink shows the empty state and offers reset or broader filters. Screen `UC04-A1`.
2. **A2 — Pet loses eligibility (step 3).** After a refresh or new query, PawLink removes a pet that has become On Hold, Not Ready, Adopted, Draft or Hidden. An old link follows UC05's unavailable flow. Screen `UC04-A2`.

**Postconditions** Only currently eligible results are shown. The query changes no business records.

**Special requirements** BR02, AC02, NFR-02, NFR-07, NFR-10. Enforce Published plus Available in the public query before filtering.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC04-S1 Entry screen / UC04-S2 Main result · `screens/uc04-01.png`

![uc04-01](screens/uc04-01.png)

- UC04-A1 No results / UC04-A2 Pet loses eligibility · `screens/uc04-02.png`

![uc04-02](screens/uc04-02.png)


<a id="uc05"></a>

### UC05 — View Pet Details
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** Guest / User

**Description** Read the public, recorded details of an eligible pet and find the shelter or application entry point.

**Preconditions** The actor opens a pet link or selects a catalogue card. Eligibility is checked on access.

**Basic flow**

1. The actor opens a pet detail from the results or from a direct link.
2. PawLink checks the listing is Published and the pet is Available at request time.
3. PawLink displays recorded details, photos where available, and shelter and policy links.
4. A signed-in User can proceed to UC08. Guests see the sign-in entry to continue.

**Alternative flows**

1. **A1 — Old, missing or ineligible listing (step 2).** PawLink shows a neutral unavailable page without exposing internal reasons or pet data. Screen `UC05-A1`.
2. **A2 — Information unknown (step 3).** PawLink labels missing attributes as unknown, leaving the rest of the profile visible. Screen `UC05-A2`.
3. **A3 — Guest selects Apply (step 4).** PawLink prompts for sign-in. After sign-in, eligibility is checked again before opening the application form. Screen `UC05-A3`.

**Postconditions** Eligible facts are shown. Ineligible or missing records reveal no private details.

**Special requirements** BR02, AC02, NFR-02, NFR-07. Apply the public gate to direct URLs and APIs as well as catalogue navigation.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC05-S1 Entry screen / UC05-S2 Main result · `screens/uc05-01.png`

![uc05-01](screens/uc05-01.png)

- UC05-A1 Old, missing or ineligible listing / UC05-A2 Information unknown · `screens/uc05-02.png`

![uc05-02](screens/uc05-02.png)

- UC05-A3 Guest selects Apply · `screens/uc05-03.png`

![uc05-03](screens/uc05-03.png)


<a id="uc06"></a>

### UC06 — View Shelter Profile and Policies
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** Guest / User

**Description** Read a participating shelter's public contact, location and adoption or intake policies.

**Preconditions** The actor opens a shelter link. Public details exist for the happy path.

**Basic flow**

1. The actor selects a shelter from a pet page or shelter link.
2. PawLink retrieves the public name, contact, location and published policies.
3. The actor opens the relevant policy and can follow the available adoption or intake entry point.

**Alternative flows**

1. **A1 — Shelter or page unavailable (step 2).** PawLink displays a neutral unavailable state and offers a way back. Screen `UC06-A1`.
2. **A2 — Policy unavailable (step 3).** PawLink states that no policy is published for that topic and provides the public contact where available. Screen `UC06-A2`.

**Postconditions** The actor can use published information before choosing an eligible request. No data changes.

**Special requirements** BR01. Expose published shelter content only. UC26 manages these details.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC06-S1 Entry screen / UC06-S2 Main result · `screens/uc06-01.png`

![uc06-01](screens/uc06-01.png)

- UC06-A1 Shelter or page unavailable / UC06-A2 Policy unavailable · `screens/uc06-02.png`

![uc06-02](screens/uc06-02.png)


<a id="uc07"></a>

### UC07 — Read Guidance and FAQs
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** Guest / User

**Description** Read curated guidance for application, intake, appointments and handover.

**Preconditions** The Help page is accessible.

**Basic flow**

1. The actor opens Help or FAQs.
2. The actor chooses a topic and expands a question.
3. PawLink shows the curated answer with relevant links to policy or request guidance.

**Alternative flows**

1. **A1 — No published answer (step 3).** PawLink offers the topic index or directs the actor to the shelter's public contact for case-specific information. Screen `UC07-A1`.

**Postconditions** Guidance is displayed. No request, appointment or pet changes status.

**Special requirements** Use authored content and link to published shelter policy where applicable. Shelter staff make case-specific decisions.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC07-S1 Entry screen / UC07-S2 Main result · `screens/uc07-01.png`

![uc07-01](screens/uc07-01.png)

- UC07-A1 No published answer · `screens/uc07-02.png`

![uc07-02](screens/uc07-02.png)


<a id="uc13"></a>

### UC13 — Find Pet Matches with AI
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** User

**Description** Turn a natural-language description into criteria and explain matches using eligible, recorded pets.

**Preconditions** Live matching requires a signed-in User. Candidate records can be empty.

**Basic flow**

1. The User opens AI Matching, describes living space and care constraints, then submits.
2. The model extracts hard constraints and preferences. PawLink validates the criteria.
3. PawLink filters to Published and Available pets and ranks candidates using recorded facts that satisfy required constraints.
4. PawLink displays grounded explanations, labels unknown attributes, and links to public pet details.

**Alternative flows**

1. **A1 — Guest opens matching (step 1).** PawLink shows an introduction and a labelled example, then prompts sign-in for live matching. Screen `UC13-A1`.
2. **A2 — Empty or unclear prompt (step 2).** PawLink asks for missing or ambiguous criteria instead of guessing, retaining the User's text for refinement. Screen `UC13-A2`.
3. **A3 — No eligible candidates (step 3).** PawLink explains that no currently eligible pet meets the verified hard constraints. The User can refine the input or browse manually. Screen `UC13-A3`.
4. **A4 — Timeout, provider error or invalid response (step 2–4).** PawLink shows a clear fallback and offers manual search. It suppresses unsupported explanations. Screen `UC13-A4`.
5. **A5 — Candidate changes state (step 4).** PawLink omits a newly ineligible result on a fresh response. An already displayed result that is opened later is checked again by UC05. Screen `UC13-A5`.

**Postconditions** Grounded matches, a clarification request, an empty result or a fallback is displayed. No pet, application or request state changes.

**Special requirements** D5-A, BR02, BR09, AC16, NFR-08, NFR-13, NFR-14. Use the 20-second timeout target. Send only matching inputs and necessary public pet facts to the model. No applicant data or adoption decisions.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC13-S1 Entry screen / UC13-S2 Main result · `screens/uc13-01.png`

![uc13-01](screens/uc13-01.png)

- UC13-A1 Guest opens matching / UC13-A2 Empty or unclear prompt · `screens/uc13-02.png`

![uc13-02](screens/uc13-02.png)

- UC13-A3 No eligible candidates / UC13-A4 Timeout, provider error or invalid response · `screens/uc13-03.png`

![uc13-03](screens/uc13-03.png)

- UC13-A5 Candidate changes state · `screens/uc13-04.png`

![uc13-04](screens/uc13-04.png)


## Adoption and personal requests
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

<a id="uc08"></a>

### UC08 — Submit an Adoption Application
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** User

**Description** Submit one active application for a pet currently open to adoption.

**Preconditions** The User is signed in. At submission the pet must be Published and Available and the User must have no non-terminal application for that pet.

**Basic flow**

1. The User opens the eligible pet and reads the shelter policy.
2. The User enters contact, housing and care details, acknowledges the policy and submits.
3. PawLink checks identity, required fields, the current visibility gate and one-active-application rule.
4. PawLink saves Submitted, sends the relevant in-app notification, and links to UC09.

**Alternative flows**

1. **A1 — Session missing or expired (step 1).** PawLink asks for sign-in and rechecks eligibility after return. No guest submission is accepted. Screen `UC08-A1`.
2. **A2 — Pet stops accepting applications (step 3).** PawLink rejects the submission if eligibility changed and returns the User to the catalogue or current private request where permitted. Screen `UC08-A2`.
3. **A3 — Active application already exists (step 3).** PawLink rejects a duplicate and offers the User a link to their own existing application. Screen `UC08-A3`.
4. **A4 — Required information or acknowledgement missing (step 3).** PawLink highlights missing fields or policy acknowledgement and keeps entered data for correction. Screen `UC08-A4`.

**Postconditions** Success: One Submitted application is linked to the User, pet and shelter. Pet availability and competing applications are unchanged. Failure creates no application.

**Special requirements** D7-A, BR01–BR04, BR11–BR13, AC01–AC04. Recheck eligibility and duplicate constraints at write time.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC08-S1 Entry screen / UC08-S2 Main result · `screens/uc08-01.png`

![uc08-01](screens/uc08-01.png)

- UC08-A1 Session missing or expired / UC08-A2 Pet stops accepting applications · `screens/uc08-02.png`

![uc08-02](screens/uc08-02.png)

- UC08-A3 Active application already exists / UC08-A4 Required information or acknowledgement missing · `screens/uc08-03.png`

![uc08-03](screens/uc08-03.png)


<a id="uc09"></a>

### UC09 — Track Personal Requests
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** User

**Description** Read the status, history, next steps and appointments for the User's adoption and intake requests.

**Preconditions** The User is signed in.

**Basic flow**

1. The User opens My Requests and selects adoption or intake.
2. PawLink lists records owned by the signed-in User.
3. The User opens a request to see current status, history, next actions and appointments.
4. PawLink shows eligible actions such as supplying requested information or withdrawing.

**Alternative flows**

1. **A1 — No requests (step 2).** PawLink shows an empty dashboard and links to discovery or intake. Screen `UC09-A1`.
2. **A2 — Pet listing is unavailable (step 3).** PawLink retains access to the User's private request and omits the unavailable public detail link. Screen `UC09-A2`.
3. **A3 — Another user's request or invalid link (step 3).** PawLink denies access without revealing request data or other applicants. Screen `UC09-A3`.

**Postconditions** Only the User's own request data is shown. Status is unchanged.

**Special requirements** BR01, BR12, AC15, NFR-01. A private request remains visible to its owner after a listing loses public eligibility.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC09-S1 Entry screen / UC09-S2 Main result · `screens/uc09-01.png`

![uc09-01](screens/uc09-01.png)

- UC09-A1 No requests / UC09-A2 Pet listing is unavailable · `screens/uc09-02.png`

![uc09-02](screens/uc09-02.png)

- UC09-A3 Another user's request or invalid link · `screens/uc09-03.png`

![uc09-03](screens/uc09-03.png)


<a id="uc10"></a>

### UC10 — Supply Requested Information
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** User

**Description** Respond on an existing adoption or intake request when staff asks for more information.

**Preconditions** The signed-in User owns the request and its current status is Needs Information.

**Basic flow**

1. The User opens the request and reads the staff question.
2. The User enters the requested information and submits the response.
3. PawLink validates the response, ownership and current status.
4. PawLink saves the response on the same record, returns it to Under Review and notifies the shelter.

**Alternative flows**

1. **A1 — Response incomplete (step 3).** PawLink marks what is missing and preserves editable information. Screen `UC10-A1`.
2. **A2 — Now waitlisted or no longer requesting information (step 3).** PawLink refreshes the request and blocks the outdated action. An update cannot leave Waitlisted. Screen `UC10-A2`.
3. **A3 — Terminal or inaccessible request (step 3).** PawLink blocks editing. It shows the terminal history only to the request owner. Screen `UC10-A3`.

**Postconditions** Success: Requested information is attached to the same request, status returns to Under Review, and authorised staff is notified. Failure leaves status unchanged.

**Special requirements** BR01, BR12, BR13. Validate ownership and eligible transition at write time, preserving request history.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC10-S1 Entry screen / UC10-S2 Main result · `screens/uc10-01.png`

![uc10-01](screens/uc10-01.png)

- UC10-A1 Response incomplete / UC10-A2 Now waitlisted or no longer requesting information · `screens/uc10-02.png`

![uc10-02](screens/uc10-02.png)

- UC10-A3 Terminal or inaccessible request · `screens/uc10-03.png`

![uc10-03](screens/uc10-03.png)


<a id="uc11"></a>

### UC11 — Withdraw an Adoption Application
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** User

**Description** End the User's own non-terminal adoption application, including one on hold or approved for handover.

**Preconditions** The User is the signed-in owner. The application is in a non-terminal state.

**Basic flow**

1. The User opens the application and selects Withdraw.
2. PawLink explains the impact and shows an optional reason field. The User confirms.
3. PawLink rechecks ownership and latest status, saves Withdrawn, audits the action and cancels linked Pending Confirmation and Confirmed appointments.
4. For a holder with a still-eligible pet, PawLink releases the hold, returns the pet to Available and moves waitlisted applicants to Under Review. It notifies affected parties individually.

**Alternative flows**

1. **A1 — User keeps the application (step 2).** The User dismisses confirmation and returns to the same application with no write. Screen `UC11-A1`.
2. **A2 — Application is not the holder (step 4).** PawLink withdraws only this application and cancels its active appointments. The existing holder and queue are unaffected. Screen `UC11-A2`.
3. **A3 — Pet no longer eligible (step 4).** PawLink does not reopen an Adopted or Not Ready pet. It applies the relevant terminal or waitlist rule and shows only the User's own outcome. Screen `UC11-A3`.
4. **A4 — Already terminal or inaccessible (step 3).** PawLink rejects the stale or unauthorised withdrawal, showing an owned latest status where permitted. Screen `UC11-A4`.

**Postconditions** Success: Application is Withdrawn. Active linked appointments are Cancelled. Hold and waitlist follow the pet's latest eligibility. Historical records are retained.

**Special requirements** BR04, BR05, BR07, BR10, BR12, AC06, NFR-15. Late-withdrawal notices cannot prevent withdrawal. Hold release and request updates must be consistent.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC11-S1 Entry screen / UC11-S2 Main result · `screens/uc11-01.png`

![uc11-01](screens/uc11-01.png)

- UC11-A1 User keeps the application / UC11-A2 Application is not the holder · `screens/uc11-02.png`

![uc11-02](screens/uc11-02.png)

- UC11-A3 Pet no longer eligible / UC11-A4 Already terminal or inaccessible · `screens/uc11-03.png`

![uc11-03](screens/uc11-03.png)


<a id="uc20"></a>

### UC20 — Review Adoption Applications and Manage Hold/Waitlist
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** Shelter Staff

**Description** Review the pet's adoption pool, make staff decisions and acquire an exclusive hold for a selected applicant.

**Preconditions** Staff belongs to the shelter that owns the pet and applications. Each action requires an allowed current state.

**Basic flow**

1. Staff opens the shelter's pool for the pet, filters or sorts by status, time or completeness, and opens a Submitted application.
2. Staff begins review and PawLink moves the application to Under Review.
3. Staff selects Approve for Visit. PawLink rechecks that the pet is Published and Available, no holder exists, and the application remains eligible.
4. PawLink records the holder, moves the pet to On Hold, changes all other Submitted, Under Review and Needs Information competitors to Waitlisted, and sends private notifications.
5. Visit and handover outcomes are recorded through UC22.

**Alternative flows**

1. **A1 — Information required (step 2).** From Under Review, Staff records the questions. PawLink changes to Needs Information and notifies the applicant. UC10 returns it to Under Review when answered. Screen `UC20-A1`.
2. **A2 — Reject or close (step 2).** Staff provides a reason. PawLink applies Rejected only for a permitted suitability decision, or Closed for an operational end, and cancels active linked appointments. Screen `UC20-A2`.
3. **A3 — Hold lost or eligibility changed (step 3).** If another hold wins, the pet is ineligible or the app state changed, PawLink refuses this write and refreshes the pool, preventing a second holder. Screen `UC20-A3`.
4. **A4 — Holder withdraws, is rejected or closed (step 4).** A still-eligible pet becomes Available and Waitlisted applications return to Under Review. Staff chooses again through step 3. Screen `UC20-A4`.
5. **A5 — Pet moves to Not Ready during hold (step 4).** D2-A closes all active applications with a reason and cancels active appointments. Later availability does not reopen them. Screen `UC20-A5`.

**Postconditions** Chosen application is Approved for Visit, pet is On Hold and active competitors become Waitlisted in the same operation. Other decisions follow the adoption transitions. Reviews and outcomes are auditable.

**Special requirements** BR01, BR03–BR05, BR10–BR14, AC05–AC07, NFR-03. Apply deterministic filters only, enforce a single holder on concurrent updates, and never expose competing applicants to Users.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC20-S1 Entry screen / UC20-S2 Main result · `screens/uc20-01.png`

![uc20-01](screens/uc20-01.png)

- UC20-A1 Information required / UC20-A2 Reject or close · `screens/uc20-02.png`

![uc20-02](screens/uc20-02.png)

- UC20-A3 Hold lost or eligibility changed / UC20-A4 Holder withdraws, is rejected or closed · `screens/uc20-03.png`

![uc20-03](screens/uc20-03.png)

- UC20-A5 Pet moves to Not Ready during hold · `screens/uc20-04.png`

![uc20-04](screens/uc20-04.png)


<a id="uc22"></a>

### UC22 — Record Adoption Visit or Handover Outcome
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** Shelter Staff

**Description** Record the actual visit outcome or complete adoption after physical handover.

**Preconditions** Staff is authorised for the request and opens a linked Confirmed appointment. A handover requires Approved for Handover after a completed suitable visit.

**Basic flow**

1. Staff opens the Confirmed Adoption Visit after the actual visit.
2. Staff confirms attendance and selects Suitable. PawLink saves the visit as Completed and moves the application to Approved for Handover.
3. After the separately arranged Adoption Handover happens, Staff opens its Confirmed appointment and confirms physical handover.
4. PawLink records the appointment and application Completed, pet Adopted, and competitors Closed with a reason, then sends private notices.

**Alternative flows**

1. **A1 — Not suitable (step 2).** Staff records the required reason. PawLink marks visit Completed, rejects the application, cancels remaining active appointments and applies the eligible release and waitlist rules. Screen `UC22-A1`.
2. **A2 — Further review needed (step 2).** PawLink marks the visit Completed and keeps Approved for Visit. Staff may review further before moving to handover. Screen `UC22-A2`.
3. **A3 — No-show (step 2–3).** Staff records No-show for the Confirmed appointment. The application stays in its current state and the parties can arrange another time. Screen `UC22-A3`.
4. **A4 — Handover or visit gate unmet (step 3).** If the event has not happened, visit approval is missing, or the record is no longer actionable, PawLink blocks completion. An authorised repeat returns the saved outcome. Screen `UC22-A4`.

**Postconditions** A suitable visit completes its appointment and enables handover. A confirmed physical handover completes the holder application and appointment, marks the pet Adopted and closes waitlisted applications with a reason.

**Special requirements** D4-A, BR04, BR05, BR07, BR08, BR12, AC08–AC11, AC14, NFR-04, NFR-09. Record actor and time. Coordinate all changes atomically and make repeat completion safe.

**Prototype screen files**

S1–S2 show the visit and S3–S4 show the subsequent handover and completed adoption.

- UC22-S1 Entry screen / UC22-S2 Main result · `screens/uc22-01.png`

![uc22-01](screens/uc22-01.png)

- UC22-S3 Adoption handover / UC22-S4 Adoption completed · `screens/uc22-02.png`

![uc22-02](screens/uc22-02.png)

- UC22-A1 Not suitable / UC22-A2 Further review needed · `screens/uc22-03.png`

![uc22-03](screens/uc22-03.png)

- UC22-A3 No-show / UC22-A4 Handover or visit gate unmet · `screens/uc22-04.png`

![uc22-04](screens/uc22-04.png)


## Animal intake
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

<a id="uc12"></a>

### UC12 — Submit an Intake Request
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** User

**Description** Ask a shelter to take in an animal through Owner Surrender or Found Animal.

**Preconditions** The User is signed in and selects a shelter that can receive an intake request.

**Basic flow**

1. The User selects a shelter, reads its intake policy and chooses Owner Surrender.
2. The User supplies animal details, current carer and the reason for surrender. They may include attachments.
3. PawLink validates ownership of the session and submitted fields, then creates a Submitted request for that shelter.
4. PawLink notifies authorised staff and offers the request tracking link.

**Alternative flows**

1. **A1 — Found Animal (step 1–2).** PawLink displays the Found Animal form. The User provides the time and place found, identifying features and observed condition, then continues at step 3. Screen `UC12-A1`.
2. **A2 — Guest or expired session (step 1).** PawLink prompts for sign-in before accepting the intake request. Screen `UC12-A2`.
3. **A3 — Required information invalid or missing (step 3).** PawLink shows the fields that need correction and leaves the request uncreated. Screen `UC12-A3`.
4. **A4 — Shelter unavailable (step 3).** PawLink blocks routing to an unavailable shelter and lets the User choose another. Screen `UC12-A4`.

**Postconditions** Success: An Intake Request is Submitted and routed to the shelter. No Pet Record or receipt exists yet.

**Special requirements** D7-A, BR01, BR06, BR12, BR13, AC01, AC12. Attachments are optional. Detailed limits and accepted formats remain under OP01.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC12-S1 Entry screen / UC12-S2 Main result · `screens/uc12-01.png`

![uc12-01](screens/uc12-01.png)

- UC12-A1 Found Animal / UC12-A2 Guest or expired session · `screens/uc12-02.png`

![uc12-02](screens/uc12-02.png)

- UC12-A3 Required information invalid or missing / UC12-A4 Shelter unavailable · `screens/uc12-03.png`

![uc12-03](screens/uc12-03.png)


<a id="uc21"></a>

### UC21 — Review an Intake Request
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** Shelter Staff

**Description** Review an Owner Surrender or Found Animal request and decide whether the shelter can proceed to an intake handover.

**Preconditions** Staff is authorised for the shelter named in the request. The request is in the appropriate review state.

**Basic flow**

1. Staff opens a Submitted intake request and begins review, moving it to Under Review.
2. Staff inspects the submitted information for its intake type.
3. Staff selects Accept for Handover. PawLink validates current status and scope, saves Accepted for Handover and notifies the User.
4. Staff can arrange an Intake Handover at the shelter using UC14.

**Alternative flows**

1. **A1 — Additional information required (step 2).** Staff writes a request for information. PawLink saves Needs Information and notifies the User. The answer in UC10 returns it to Under Review. Screen `UC21-A1`.
2. **A2 — Intake declined (step 3).** Staff records a reason and saves Declined. PawLink notifies the requester. No handover or pet record is created. Screen `UC21-A2`.
3. **A3 — Operational closure (step 3).** For an allowed current state, Staff records the reason and saves Closed. PawLink cancels active appointments, notifies the User and retains history. Screen `UC21-A3`.
4. **A4 — Concurrent withdrawal, stale decision or wrong shelter (step 3).** PawLink refuses the write. Authorised Staff can refresh the latest status. Out-of-scope staff receive no request data. Screen `UC21-A4`.
5. **A5 — Handover cancelled or missed (step 4).** The appointment ends separately. The request remains Accepted for Handover. The parties may arrange another appointment or Staff may close with a reason. Screen `UC21-A5`.

**Postconditions** The review decision is recorded and notified. Accepted for Handover allows scheduling. No pet record is created until UC23.

**Special requirements** BR01, BR06, BR07, BR12, BR13, AC12. Record decisions, reasons where required, and audit data.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC21-S1 Entry screen / UC21-S2 Main result · `screens/uc21-01.png`

![uc21-01](screens/uc21-01.png)

- UC21-A1 Additional information required / UC21-A2 Intake declined · `screens/uc21-02.png`

![uc21-02](screens/uc21-02.png)

- UC21-A3 Operational closure / UC21-A4 Concurrent withdrawal, stale decision or wrong shelter · `screens/uc21-03.png`

![uc21-03](screens/uc21-03.png)

- UC21-A5 Handover cancelled or missed · `screens/uc21-04.png`

![uc21-04](screens/uc21-04.png)


<a id="uc23"></a>

### UC23 — Confirm Animal Received
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** Shelter Staff

**Description** Record that the selected animal was physically received at the shelter.

**Preconditions** Staff is authorised for the intake request. It is Accepted for Handover and the physical handover has occurred.

**Basic flow**

1. After the physical handover, Staff opens the accepted intake request and confirms the animal was received at the shelter.
2. PawLink verifies shelter access and current status, then records receipt, actor and time.
3. In the same consistent operation, PawLink creates or links exactly one internal pet record and applies the Not Ready and Draft defaults.
4. PawLink notifies the User and opens the internal record for authorised Staff.

**Alternative flows**

1. **A1 — Physical handover missing or no-show (step 1–2).** PawLink withholds Received and any new pet record. It offers appointment follow-up where appropriate. Screen `UC23-A1`.
2. **A2 — Request no longer eligible or out of scope (step 2).** PawLink rejects receipt after withdrawal, decline or closure, and gives no details to unauthorised staff. Screen `UC23-A2`.
3. **A3 — Repeat or concurrent confirmation (step 2–3).** PawLink returns the authorised saved receipt and existing linked pet record. No duplicate is created. Screen `UC23-A3`.

**Postconditions** Intake is Received and exactly one internal pet record is created or linked. The record defaults to Not Ready and the listing to Draft.

**Special requirements** D3-A, BR06, BR07, BR12, BR13, AC12–AC13, NFR-04, NFR-09. Record receipt and pet linkage together. Repeated confirmation returns the existing result.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC23-S1 Entry screen / UC23-S2 Main result · `screens/uc23-01.png`

![uc23-01](screens/uc23-01.png)

- UC23-A1 Physical handover missing or no-show / UC23-A2 Request no longer eligible or out of scope · `screens/uc23-02.png`

![uc23-02](screens/uc23-02.png)

- UC23-A3 Repeat or concurrent confirmation · `screens/uc23-03.png`

![uc23-03](screens/uc23-03.png)


<a id="uc25"></a>

### UC25 — Withdraw an Intake Request
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** User

**Description** End the User's intake request before the shelter takes receipt.

**Preconditions** The signed-in User owns the request. Status is Submitted, Under Review, Needs Information or Accepted for Handover.

**Basic flow**

1. The User opens the request and selects Withdraw.
2. PawLink shows the impact and optional reason. The User confirms.
3. PawLink validates ownership and current state, records Withdrawn with audit data and cancels linked Pending Confirmation or Confirmed appointments.
4. PawLink notifies the shelter and shows the updated request history.

**Alternative flows**

1. **A1 — User keeps the request (step 2).** The User dismisses the confirmation. No records change. Screen `UC25-A1`.
2. **A2 — Request terminal or out of scope (step 3).** Received, Declined, Closed and Withdrawn cannot be withdrawn again. PawLink refuses unauthorised access and shows the latest status only to the owner. Screen `UC25-A2`.
3. **A3 — Historical appointment exists (step 3).** On successful withdrawal PawLink retains completed, no-show, declined and cancelled entries in the timeline. Screen `UC25-A3`.

**Postconditions** Success: Request is Withdrawn. Active appointments are Cancelled, historical appointments are retained and no receipt or pet record is created.

**Special requirements** BR01, BR06, BR07, BR12, BR13. Race with UC23 is resolved using the saved current state.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC25-S1 Entry screen / UC25-S2 Main result · `screens/uc25-01.png`

![uc25-01](screens/uc25-01.png)

- UC25-A1 User keeps the request / UC25-A2 Request terminal or out of scope · `screens/uc25-02.png`

![uc25-02](screens/uc25-02.png)

- UC25-A3 Historical appointment exists · `screens/uc25-03.png`

![uc25-03](screens/uc25-03.png)


## Appointment coordination
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

<a id="uc14"></a>

### UC14 — Propose an Appointment
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** User / Shelter Staff

**Description** Offer a time and place for an adoption visit, adoption handover or intake handover.

**Preconditions** The actor can access the active request. Adoption Visit requires Approved for Visit, Adoption Handover requires Approved for Handover after a suitable visit, and Intake Handover requires Accepted for Handover.

**Basic flow**

1. The actor opens an authorised request and chooses an eligible appointment type.
2. The actor enters date, time and location and sends the proposal.
3. PawLink checks scope, request state, type, scheduling data and active appointment constraints.
4. PawLink saves Pending Confirmation, associates the proposer and notifies the other party.

**Alternative flows**

1. **A1 — Request ended, inaccessible or appointment type locked (step 1).** PawLink blocks the action. An adoption handover stays unavailable until the visit requirement is satisfied. Screen `UC14-A1`.
2. **A2 — Invalid time, location or conflict (step 3).** PawLink highlights invalid entries or a conflicting confirmed appointment. The actor can correct the form or use UC16 for a confirmed schedule. Screen `UC14-A2`.
3. **A3 — Intake Handover (step 1–2).** For Accepted for Handover, the actor selects Intake Handover and proposes a time at the designated shelter. Processing continues at step 3. Screen `UC14-A3`.

**Postconditions** One Pending Confirmation appointment is linked to the request with its proposer. Request status is unchanged.

**Special requirements** BR01, BR07, BR08, BR12, BR13, AC08–AC11. Intake handover is at the shelter. Detailed scheduling and conflict policy is under OP05.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC14-S1 Entry screen / UC14-S2 Main result · `screens/uc14-01.png`

![uc14-01](screens/uc14-01.png)

- UC14-A1 Request ended, inaccessible or appointment type locked / UC14-A2 Invalid time, location or conflict · `screens/uc14-02.png`

![uc14-02](screens/uc14-02.png)

- UC14-A3 Intake Handover · `screens/uc14-03.png`

![uc14-03](screens/uc14-03.png)


<a id="uc15"></a>

### UC15 — Confirm or Decline an Appointment
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** User / Shelter Staff

**Description** Respond to a pending appointment proposed by the other party.

**Preconditions** The actor is the authorised recipient. The request is active and the appointment is Pending Confirmation.

**Basic flow**

1. The recipient opens the pending appointment and reviews the time and location.
2. The recipient selects Confirm.
3. PawLink verifies the responder, pending state and absence of a competing confirmation, then saves Confirmed.
4. PawLink notifies the proposer and displays the confirmed appointment.

**Alternative flows**

1. **A1 — Decline the offered time (step 2).** The recipient chooses Decline and may give a reason. PawLink records Declined and notifies the proposer. The request remains active. Screen `UC15-A1`.
2. **A2 — Proposer, wrong scope or already answered (step 2–3).** PawLink blocks a self-response, unauthorised response or stale action. It shows current status only to an authorised participant. Screen `UC15-A2`.
3. **A3 — Competing confirmation or request ended (step 3).** PawLink refuses a second confirmation or response for an ended request and refreshes the relevant details where authorised. Screen `UC15-A3`.

**Postconditions** The appointment becomes Confirmed or Declined. The related request state is unchanged and the proposer is notified.

**Special requirements** BR01, BR07, BR12, AC10, AC11. Enforce at most one active Confirmed appointment per request and type.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC15-S1 Entry screen / UC15-S2 Main result · `screens/uc15-01.png`

![uc15-01](screens/uc15-01.png)

- UC15-A1 Decline the offered time / UC15-A2 Proposer, wrong scope or already answered · `screens/uc15-02.png`

![uc15-02](screens/uc15-02.png)

- UC15-A3 Competing confirmation or request ended · `screens/uc15-03.png`

![uc15-03](screens/uc15-03.png)


<a id="uc16"></a>

### UC16 — Propose a Different Appointment Time
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** User / Shelter Staff

**Description** Replace a pending or confirmed appointment with a new proposal while preserving appointment history.

**Preconditions** The actor can access the active request. A pending proposal can be countered by its recipient, or either authorised party can request a change to a Confirmed appointment.

**Basic flow**

1. The actor opens a confirmed appointment and selects Suggest another time.
2. The actor chooses a valid slot and accepts the message that the old slot will be cancelled.
3. PawLink verifies rights and current state, records the old appointment as Cancelled and creates a linked Pending Confirmation appointment in the same operation.
4. PawLink notifies the recipient, who can respond through UC15.

**Alternative flows**

1. **A1 — Counter a pending proposal (step 1–3).** The authorised recipient proposes another time. PawLink saves the old proposal as Declined with the counterproposal reason and creates the replacement. Screen `UC16-A1`.
2. **A2 — Replacement declined (step 4).** The proposed replacement becomes Declined. The original record stays Cancelled or Declined. The parties may start a fresh proposal using UC14. Screen `UC16-A2`.
3. **A3 — Invalid slot or conflicting schedule (step 2–3).** PawLink rejects the replacement, shows the validation or conflict issue and preserves the current appointment. Screen `UC16-A3`.
4. **A4 — Terminal request, stale action or wrong scope (step 3).** PawLink blocks the replacement. The current schedule remains as recorded and is shown only if authorised. Screen `UC16-A4`.

**Postconditions** The replacement is Pending Confirmation and linked to its predecessor. The prior pending proposal is Declined or the prior confirmed appointment is Cancelled. The request is unchanged.

**Special requirements** D1-B, BR07, BR12, AC10, AC11. Replace the old and new records in one operation with an auditable history.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC16-S1 Entry screen / UC16-S2 Main result · `screens/uc16-01.png`

![uc16-01](screens/uc16-01.png)

- UC16-A1 Counter a pending proposal / UC16-A2 Replacement declined · `screens/uc16-02.png`

![uc16-02](screens/uc16-02.png)

- UC16-A3 Invalid slot or conflicting schedule / UC16-A4 Terminal request, stale action or wrong scope · `screens/uc16-03.png`

![uc16-03](screens/uc16-03.png)


<a id="uc17"></a>

### UC17 — Cancel an Appointment
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** User / Shelter Staff

**Description** Cancel a pending proposal or confirmed appointment with an optional reason.

**Preconditions** The actor is authorised and the appointment is Pending Confirmation or Confirmed.

**Basic flow**

1. The actor opens the appointment and chooses Cancel.
2. PawLink shows the effect. The actor optionally enters a reason and confirms.
3. PawLink checks scope and latest state, then saves Cancelled with audit details.
4. PawLink notifies the participants and shows the updated appointment history.

**Alternative flows**

1. **A1 — Actor keeps the existing appointment (step 2).** The actor dismisses the prompt. The appointment remains as recorded. Screen `UC17-A1`.
2. **A2 — Already terminal or outside scope (step 3).** PawLink rejects repeated or unauthorised cancellation. Historical Cancelled, Declined, Completed and No-show entries remain intact. Screen `UC17-A2`.
3. **A3 — Request ends concurrently (step 3).** The request workflow cancels active linked appointments and preserves historical ones. Manual cancellation reloads the new state. Screen `UC17-A3`.

**Postconditions** The appointment is Cancelled and retained in history. Manual cancellation leaves the related request state unchanged.

**Special requirements** BR01, BR07, BR12, BR13, AC11. Save actor and time. An ended request separately cancels active linked appointments.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC17-S1 Entry screen / UC17-S2 Main result · `screens/uc17-01.png`

![uc17-01](screens/uc17-01.png)

- UC17-A1 Actor keeps the existing appointment / UC17-A2 Already terminal or outside scope · `screens/uc17-02.png`

![uc17-02](screens/uc17-02.png)

- UC17-A3 Request ends concurrently · `screens/uc17-03.png`

![uc17-03](screens/uc17-03.png)


## Shelter records and notifications
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

<a id="uc18"></a>

### UC18 — Manage an Internal Pet Record
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** Shelter Staff

**Description** Create or update an authorised shelter's internal animal record and track availability.

**Preconditions** Staff is signed in and has access to the shelter and record or permission to create one.

**Basic flow**

1. Staff opens an existing internal record or creates a record using the shelter workflow.
2. Staff enters recorded attributes and any authorised availability update.
3. PawLink checks shelter scope, required fields and the intended transition.
4. PawLink saves the record and shows the internal state. Publication is handled in UC19.

**Alternative flows**

1. **A1 — Record from received intake (step 1).** Staff opens the single record linked by UC23 with Not Ready and Draft defaults. PawLink offers editing of that record. Screen `UC18-A1`.
2. **A2 — On Hold to Not Ready (step 3).** Staff records the reason. PawLink closes all active adoption applications, cancels linked active appointments and notifies each applicant privately. Screen `UC18-A2`.
3. **A3 — Invalid fields or transition (step 3).** PawLink highlights corrections and preserves the last saved record. Screen `UC18-A3`.
4. **A4 — Other shelter or stale edit (step 3).** PawLink rejects edits outside staff scope and offers a reload for an authorised stale edit. Screen `UC18-A4`.

**Postconditions** Valid edits are saved internally. Public visibility still requires Published and Available. A Not Ready transition during a hold applies D2-A.

**Special requirements** BR01, BR02, BR06, BR10, BR12, BR13, AC07. Audit consequential availability changes. Do not duplicate pet records created by UC23.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC18-S1 Entry screen / UC18-S2 Main result · `screens/uc18-01.png`

![uc18-01](screens/uc18-01.png)

- UC18-A1 Record from received intake / UC18-A2 On Hold to Not Ready · `screens/uc18-02.png`

![uc18-02](screens/uc18-02.png)

- UC18-A3 Invalid fields or transition / UC18-A4 Other shelter or stale edit · `screens/uc18-03.png`

![uc18-03](screens/uc18-03.png)


<a id="uc19"></a>

### UC19 — Publish or Hide a Public Listing
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** Shelter Staff

**Description** Manage publication of an internal pet's public listing independently from availability.

**Preconditions** Staff is authorised for the pet's shelter and has a valid internal pet record.

**Basic flow**

1. Staff opens the pet's listing settings.
2. Staff chooses a valid publication state and saves.
3. PawLink validates scope, required public fields and latest availability.
4. PawLink saves the publication state and displays whether the public visibility gate is satisfied.

**Alternative flows**

1. **A1 — Hide the listing or retain a draft (step 2).** PawLink saves Hidden or Draft. The listing is excluded from catalogue, direct public details, AI and new applications. Existing records are retained. Screen `UC19-A1`.
2. **A2 — Published but unavailable (step 4).** A Published listing whose pet is On Hold, Not Ready or Adopted stays out of all public channels. PawLink shows the two separate states to Staff. Screen `UC19-A2`.
3. **A3 — Required data missing, stale write or other shelter (step 3).** PawLink refuses an invalid or unauthorised change and leaves the prior state intact. It offers correction or reload only inside the authorised workspace. Screen `UC19-A3`.

**Postconditions** The intended publication state is saved when valid. Public discovery applies Published and Available together. Existing private requests and history are preserved.

**Special requirements** BR01, BR02, BR11, BR13, AC02. Publication alone cannot override availability or close existing requests.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC19-S1 Entry screen / UC19-S2 Main result · `screens/uc19-01.png`

![uc19-01](screens/uc19-01.png)

- UC19-A1 Hide the listing or retain a draft / UC19-A2 Published but unavailable · `screens/uc19-02.png`

![uc19-02](screens/uc19-02.png)

- UC19-A3 Required data missing, stale write or other shelter · `screens/uc19-03.png`

![uc19-03](screens/uc19-03.png)


<a id="uc26"></a>

### UC26 — Manage Shelter Profile and Policies
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

**Actors** Shelter Staff

**Description** Maintain public shelter information and published adoption and intake policies.

**Preconditions** Staff is authorised to administer the selected shelter's profile.

**Basic flow**

1. Staff opens the shelter profile editor.
2. Staff updates public identity, contact, address and policy text within their permissions.
3. PawLink validates shelter scope and input, then saves the update with audit data.
4. The published information is available through UC06. Existing requests retain the policy applicable when submitted.

**Alternative flows**

1. **A1 — Missing or invalid details (step 3).** PawLink prompts for correction and leaves the prior public version in place. Screen `UC26-A1`.
2. **A2 — Wrong scope or stale update (step 3).** PawLink denies access or asks authorised Staff to reload updated content before saving. Screen `UC26-A2`.
3. **A3 — Requests already exist under an older policy (step 4).** PawLink makes the current policy available for new requests and preserves the applicable policy for existing submissions. Screen `UC26-A3`.

**Postconditions** Valid changes become visible to public readers where published. Information applicable to existing requests is preserved.

**Special requirements** BR01, BR13, OP04. Preserve the policy applicable when a request was submitted. The exact version or snapshot implementation is an open design decision.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC26-S1 Entry screen / UC26-S2 Main result · `screens/uc26-01.png`

![uc26-01](screens/uc26-01.png)

- UC26-A1 Missing or invalid details / UC26-A2 Wrong scope or stale update · `screens/uc26-02.png`

![uc26-02](screens/uc26-02.png)

- UC26-A3 Requests already exist under an older policy · `screens/uc26-03.png`

![uc26-03](screens/uc26-03.png)


<a id="uc27"></a>

### UC27 — View In-App Notifications
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

**Actors** User / Shelter Staff

**Description** Read private notifications for permitted request, appointment, hold and handover events.

**Preconditions** The actor is signed in. The User sees own events and Staff sees only events within authorised scope.

**Basic flow**

1. The actor opens Notification Center.
2. PawLink retrieves events restricted to the actor's identity or authorised shelter workspace.
3. The actor selects an update and reads the status or action summary.
4. PawLink checks access again before opening a linked request or appointment.

**Alternative flows**

1. **A1 — No notifications (step 2).** PawLink displays an empty state and leaves the workspace available. Screen `UC27-A1`.
2. **A2 — Staff notification scope (step 2–3).** Authorised staff view shelter events such as new intake submissions. Other shelter data is excluded. Screen `UC27-A2`.
3. **A3 — Target unavailable or access revoked (step 4).** PawLink blocks navigation without exposing the linked private record. Screen `UC27-A3`.

**Postconditions** Eligible notifications are visible, and permitted links open the corresponding record. No business state is changed by viewing.

**Special requirements** D6-A, BR01, BR12, AC15, NFR-01. Notification is in-app. Retention, unread marking and retries are open under OP03.

**Prototype screen files**

S1–S2 show the entry and result of the main flow. A-series screens show the alternatives above.

- UC27-S1 Entry screen / UC27-S2 Main result · `screens/uc27-01.png`

![uc27-01](screens/uc27-01.png)

- UC27-A1 No notifications / UC27-A2 Staff notification scope · `screens/uc27-02.png`

![uc27-02](screens/uc27-02.png)

- UC27-A3 Target unavailable or access revoked · `screens/uc27-03.png`

![uc27-03](screens/uc27-03.png)


## Shared exception screen files
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Trịnh Tấn Phát

- SH-A1 / SH-A2 · Session expiration and access denial · `screens/shared-01.png`

![shared-01](screens/shared-01.png)

- SH-A3 / SH-A4 · Read failure and unconfirmed save · `screens/shared-02.png`

![shared-02](screens/shared-02.png)


## References
**Performed by:** Phạm Thái Minh | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Đàng Trung Hiện

- *PawLink Core Business & Use Case Specification*, v2.0, Sections 0–14. Business states, rules, decisions, use-case IDs and actor mapping.
- *PawLink Vision Document*, Part B, Sections 5–6. Feature context and non-functional requirements.
- *PawLink Project Plan*, Part A, Section 4.1. Sprint 3 assignments.
- *PA3-2026 Assignment Description*, Part D and Submission Guidelines. Specification, prototype and submission format.
