# Handoff notes (draft, not sent)

Prepared for the owner of PAW-53 to send. Nothing here has been sent to anyone.

## To the author of Part C (class and sequence diagrams)
New code paths since PA3: appointment scheduling and outcomes (`modules/appointment`), intake receipt and withdrawal (`modules/intake`), `pet.createFromIntake`, and the lazy canceller adapter from adoption to the appointment lifecycle. Lock order is pet row, request row, appointment rows. Cancel and no-show never change the request; only Staff handover confirmation completes an adoption or receives an intake.

## To the author of Part B (technology and integration)
Added migration `0005_appointments.sql` (appointments, appointment_events, intake_requests, `shelters.timezone`, `pets.intake_request_id`, unique partial index for one Confirmed appointment per request and type). No new framework, ORM or external provider. Times are stored as `timestamptz` and shown in the shelter time zone.

## To the author of Part D (deployment diagram)
`docs/PA submission/PA4-2026/D-Deployment-Diagram.md`: nodes browser, Cloudflare, EC2 with reverse proxy, Next.js and PostgreSQL in Docker; protocols HTTPS, HTTP, TCP 5432. Items marked Unknown (instance type, region, OS, proxy product, security-group rules, certificate mode, public address) need the real values. The proxy must send `X-Forwarded-Proto: https` so the session cookie gets `Secure`.

## To the PM
Checked commit `254fecd` plus the uncommitted PAW-53 test additions; results in `README-results.md`; demo steps in `06-demo-script.md`. Open decision: may Staff confirm intake receipt without a Confirmed Intake Handover appointment (currently yes).
