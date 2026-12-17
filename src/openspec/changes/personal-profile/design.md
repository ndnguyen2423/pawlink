## Context
The users table contains display_name and login email. The existing session identifies the active account.

## Goals / Non-Goals
Keep the original login identity and submitted snapshots intact. Changing credentials and staff administration are outside UC24.

## Decisions
Use a server-resolved User, reject extra fields and duplicate names, normalize and trim the name and enforce a 1–100 character limit. Restrict both queries by actor ID, role and active status. Return only email and display name. Refresh the server-rendered navigation after a successful save.

## Risks / Trade-offs
Read-only email protects the login address. A changed name does not modify contact fields in past requests. Simulate a forged account ID and check two independent accounts.
