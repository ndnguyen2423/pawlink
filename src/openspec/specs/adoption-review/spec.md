# adoption-review Specification

## Purpose

Lets shelter Staff review the adoption pool of their own shelter and choose one applicant as the exclusive holder of a pet, keeping pet availability, the holder, and competing applications consistent even under concurrent actions (UC20, BR04, BR10, BR14, AC05-AC07, NFR-03).

## Requirements

### Requirement: Shelter-scoped pool with deterministic filters
The system SHALL show Staff the adoption applications of pets that belong to the Staff's shelters only. Staff SHALL be able to filter by status and submission period and sort by submission time or last update, with a fixed page size and a stable order. Filtering and sorting SHALL be deterministic rules and SHALL NOT score or rank applicants by AI or hidden criteria.

#### Scenario: Own shelter only
- **GIVEN** applications for pets of shelters S1 and S2
- **WHEN** a Staff of S1 opens the pool
- **THEN** only S1 applications are listed

#### Scenario: Filter by status
- **WHEN** Staff filters by Under Review
- **THEN** only Under Review applications of their shelter are listed, in a stable order

#### Scenario: Other shelter's application by link
- **WHEN** a Staff of S2 opens an S1 application link or calls its API
- **THEN** access is denied identically to a missing record

### Requirement: Staff decisions on an application
The system SHALL let authorized Staff move an application Submitted to Under Review, Under Review to Needs Information with a recorded question, and Under Review or other permitted states to Rejected (a suitability decision) or Closed (an operational ending), each Rejected or Closed with a required reason. The system SHALL validate the transition against the allowed transitions at write time, record actor and time, notify the applicant, and cancel the application's active appointments when it ends.

#### Scenario: Start review
- **GIVEN** a Submitted application
- **WHEN** Staff starts review
- **THEN** its status is Under Review

#### Scenario: Ask for information
- **WHEN** Staff records a question on an Under Review application
- **THEN** its status is Needs Information and the applicant is notified

#### Scenario: Reject requires a reason
- **WHEN** Staff rejects without a reason
- **THEN** the decision is refused

#### Scenario: Disallowed transition
- **WHEN** Staff attempts a transition not in the allowed set, such as Submitted to Approved for Visit
- **THEN** the system refuses it and the status is unchanged

### Requirement: Approve for Visit is one atomic hold
The system SHALL, in a single transaction, re-check that the pet is Published and Available with no holder and that the application is Under Review, and then set that application to Approved for Visit, set the pet to On Hold, and set every other Submitted, Under Review, and Needs Information application of that pet to Waitlisted, and create the notifications. The system SHALL guarantee at most one holder per pet even when two Staff act at the same time: exactly one succeeds and the other is refused and shown the current state.

#### Scenario: Successful hold
- **GIVEN** pet P with U1 and U2 applications Under Review
- **WHEN** Staff approves U1 for a visit
- **THEN** U1 is Approved for Visit, P is On Hold, U2 is Waitlisted, and P disappears from Discover and its public URL

#### Scenario: Two Staff approve at once
- **GIVEN** two Staff of S1 approving two different applications of P at the same time
- **WHEN** both writes run
- **THEN** exactly one application is the holder, the pet is On Hold, the other application is Waitlisted, and the losing Staff is told the pool changed and sees the new state

#### Scenario: Stale pool view
- **GIVEN** a pool page showing P as Available while another holder was chosen
- **WHEN** Staff approves a second applicant
- **THEN** the write is refused and the pool is refreshed

#### Scenario: Ineligible pet
- **WHEN** the pet is Hidden, Not Ready, or already On Hold at write time
- **THEN** the approval is refused and nothing changes

### Requirement: Releasing the hold
The system SHALL, when the holder application is withdrawn, rejected, or closed before handover and the pet is still eligible, set the pet to Available and move Waitlisted applications to Under Review, and SHALL NOT choose a new holder automatically. When the pet is no longer eligible (Adopted or Not Ready), the system SHALL close the Waitlisted applications with a reason and keep the pet in its real state. Ending a holder application SHALL cancel its active appointments.

#### Scenario: Holder rejected, pet eligible
- **GIVEN** U1 holds P and U2 is Waitlisted
- **WHEN** Staff rejects U1 with a reason
- **THEN** P is Available, U2 is Under Review, and no holder exists until Staff chooses one

#### Scenario: Pet no longer eligible
- **GIVEN** U1 holds P and P becomes Not Ready
- **WHEN** the applications are processed
- **THEN** waitlisted applications are Closed with a reason and P stays Not Ready

### Requirement: Pet becomes Not Ready while on hold
The system SHALL provide authorized Staff a way to set a pet of their shelter to Not Ready and back to Available. When a pet On Hold becomes Not Ready, the system SHALL in one transaction close every active application of that pet with a reason, cancel their Pending Confirmation and Confirmed appointments while keeping history, and notify each applicant individually. Returning the pet to Available SHALL NOT reopen the closed applications and SHALL accept only new ones.

#### Scenario: Not Ready during hold
- **GIVEN** P is On Hold with a holder and a waitlist, and the holder has a Confirmed visit
- **WHEN** Staff sets P to Not Ready
- **THEN** all active applications are Closed with a reason, the visit is Cancelled with history kept, and each applicant is notified

#### Scenario: Pet comes back
- **WHEN** Staff later sets P to Available and it is Published
- **THEN** the closed applications stay closed and only new applications are accepted

#### Scenario: Other shelter's pet
- **WHEN** a Staff of S2 tries to change a pet of S1
- **THEN** access is denied

### Requirement: Competing applicants stay private
The system SHALL show a User only their own application and status. It SHALL NOT reveal the existence, identity, or content of other applicants, the holder, or the queue to any User.

#### Scenario: Waitlisted user view
- **GIVEN** U2 is Waitlisted behind U1
- **WHEN** U2 opens their request and the notification center
- **THEN** only U2's own status and history are shown

### Requirement: Consistent all-or-nothing operations
Every multi-record operation of this capability (hold, release, close on Not Ready, rejection with cancellation) SHALL be applied completely or not at all. A failure in the middle SHALL leave no state such as a pet with a holder while the application still shows Submitted. A repeated request for an operation that already succeeded SHALL return the saved result without repeating its effects.

#### Scenario: Failure injected between steps
- **WHEN** a failure is injected after the application was updated but before the pet was updated
- **THEN** after reload no record shows the partial change

#### Scenario: Repeated approval
- **WHEN** the same approval is submitted twice
- **THEN** one holder exists and each recipient has one notification
