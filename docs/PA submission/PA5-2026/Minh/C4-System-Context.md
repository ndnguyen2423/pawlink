# PawLink system context
**Performed by** Phạm Thái Minh with Codex assistance · **Reviewed by** Pending · **Edited by** Pending student verification

A guest can browse the public catalogue and view a labelled example. A signed-in User can request live matching. Staff remain responsible for all adoption decisions.

```mermaid
flowchart TB
    accTitle: PawLink system context
    accDescr: Three roles use PawLink. Only a signed-in User may ask for live matching. A separate local model provides constrained hints.
    G["<b>Guest</b><br/>Public visitor"]
    U["<b>User</b><br/>Applicant or pet finder"]
    S["<b>Shelter Staff</b><br/>Assigned shelter only"]
    P["<b>PawLink</b><br/>Pet discovery, adoption, intake<br/>and appointment management"]
    L["<b>LLM Service</b><br/>External to the application<br/>Local Qwen3 4B in this demo"]
    G -->|"Browses listings<br/>and a labelled example"| P
    U -->|"Edits own profile, finds pets<br/>and tracks requests"| P
    S -->|"Reviews requests and<br/>confirms handovers"| P
    P -->|"Screened prompt or<br/>anonymous fact options"| L
    L -->|"Criterion classes and<br/>reason references"| P
    classDef actor fill:#EDF4F9,stroke:#42708B,color:#18384D
    classDef app fill:#193F52,stroke:#193F52,color:#FFFFFF
    classDef external fill:#FCEEDB,stroke:#AC6E28,color:#633E1F
    class G,U,S actor
    class P app
    class L external
```

## What crosses the system boundary
**Performed by** Phạm Thái Minh with Codex assistance · **Reviewed by** Pending · **Edited by** Pending student verification

PawLink checks the session before contacting the model. It supplies screened text and candidate phrases for classification. A second call receives anonymous groups of verified reason options. The model has no access to the database, accounts, requests or profile updates.

PawLink filters Published and Available records, verifies mandatory conditions, ranks by distinct preferences and rechecks the selected facts. A suggestion never creates a hold or changes an application. Missing evidence stays unknown.

**Scope** · C4 level 1, UC13 and UC24. The model is a separate software system even when hosted on the same laptop. Level 2 and 3 diagrams belong to Hiện. The current handoff uses the PA4 container names pending comparison with H7.
