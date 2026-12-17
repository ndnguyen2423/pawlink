-- PAW-103: read-only consistency check. It selects only; nothing is repaired.
-- Run: docker exec -i pawlink-postgres-1 psql -U pawlink -d pawlink < 02-consistency-check.sql

-- A. Open or past appointments of an intake request that belong to another shelter than the request.
SELECT 'A appointment of another shelter' AS finding, a.id AS appointment_id,
       a.status, a.shelter_id AS appointment_shelter, r.shelter_id AS request_shelter, r.id AS intake_id
  FROM appointments a
  JOIN intake_requests r ON r.id = a.intake_request_id
 WHERE a.shelter_id <> r.shelter_id;

-- B. Received requests with no pet record (the half receipt this change prevents).
SELECT 'B received without pet' AS finding, r.id AS intake_id, r.shelter_id, r.received_at
  FROM intake_requests r
 WHERE r.status = 'Received'
   AND NOT EXISTS (SELECT 1 FROM pets p WHERE p.intake_request_id = r.id);

-- C. Pet records linked to a request that is not Received.
SELECT 'C pet without receipt' AS finding, p.id AS pet_id, r.id AS intake_id, r.status
  FROM pets p
  JOIN intake_requests r ON r.id = p.intake_request_id
 WHERE r.status <> 'Received';

-- D. Received requests whose receiver or time is missing.
SELECT 'D received without receiver or time' AS finding, r.id AS intake_id
  FROM intake_requests r
 WHERE r.status = 'Received' AND (r.received_by IS NULL OR r.received_at IS NULL);
