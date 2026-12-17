-- Run with psql from the repository root on a disposable PostgreSQL database.
-- Set up the pre-0010 schema and synthetic rows inside a rolled-back transaction.
\set ON_ERROR_STOP on
BEGIN;
CREATE SCHEMA paw91_migration_check;
SET LOCAL search_path TO paw91_migration_check;
\i apps/web/db/migrations/0001_pet_discovery.sql
\i apps/web/db/migrations/0002_identity.sql
\i apps/web/db/migrations/0003_adoption.sql
\i apps/web/db/migrations/0004_adoption_outcomes.sql
\i apps/web/db/migrations/0005_appointments.sql
\i apps/web/db/migrations/0006_appointment_alternatives.sql
\i apps/web/db/migrations/0007_intake_requests.sql
\i apps/web/db/migrations/0008_pet_management.sql
INSERT INTO shelters(id,name) VALUES ('11111111-1111-4111-8111-111111111111','Test Shelter');
INSERT INTO users(id,email,display_name,password_hash,role) VALUES
 ('a0000000-0000-4000-8000-000000000001','user@example.test','Test User','disabled','User'),
 ('b0000000-0000-4000-8000-000000000001','staff@example.test','Test Staff','disabled','Staff');
INSERT INTO intake_requests (id,user_id,shelter_id,kind,status,animal_name,species,description,simulated,received_at,received_by)
 SELECT ('aa000000-0000-4000-8000-00000000000'||x)::uuid,'a0000000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111',CASE WHEN x IN (2,3) THEN 'Found Animal' ELSE 'Owner Surrender' END,'Received','PrivateName91','Cat','PrivateNote91@example.test',true,now(),'b0000000-0000-4000-8000-000000000001'
 FROM generate_series(1,4) x;
INSERT INTO pets (id,shelter_id,intake_request_id,name,species,description,listing_status,availability)
 SELECT ('bb000000-0000-4000-8000-00000000000'||x)::uuid,'11111111-1111-4111-8111-111111111111',('aa000000-0000-4000-8000-00000000000'||x)::uuid,
 CASE WHEN x<3 THEN 'PrivateName91' ELSE 'StaffName' END,'Cat',
 CASE WHEN x=4 THEN 'StaffDescription' ELSE 'PrivateNote91@example.test' END,
 CASE WHEN x=1 THEN 'Draft' ELSE 'Published' END, CASE WHEN x=3 THEN 'On Hold' ELSE 'Available' END
 FROM generate_series(1,4) x;
INSERT INTO pet_photos (id,pet_id,url,alt_text,position)
 SELECT gen_random_uuid(),id,'/landing/images/art-bowl.webp','PrivateName91',1 FROM pets WHERE id::text like 'bb000000%' AND id::text NOT LIKE '%3';

CREATE TEMP VIEW observed AS
SELECT p.id, to_jsonb(p) - 'intake_copy_reviewed' AS pet, to_jsonb(i) AS intake,
       to_jsonb(f) AS photo, p.xmin AS pet_version, i.xmin AS intake_version, f.xmin AS photo_version
FROM pets p JOIN intake_requests i ON i.id=p.intake_request_id
LEFT JOIN pet_photos f ON f.pet_id=p.id
WHERE p.id::text LIKE 'bb000000-%';
CREATE TEMP TABLE original AS TABLE observed;

\i apps/web/db/migrations/0010_private_intake_copy.sql
\i apps/web/db/migrations/0011_intake_copy_review.sql
\i apps/web/db/audit/intake-copy.sql

DO $$
BEGIN
  IF (SELECT count(*) FROM original) <> 4
     OR EXISTS (TABLE original EXCEPT ALL TABLE observed)
     OR EXISTS (TABLE observed EXCEPT ALL TABLE original) THEN
    RAISE EXCEPTION 'Legacy data changed';
  END IF;
  IF (SELECT array_agg(right(pet_id::text,1) ORDER BY pet_id)
      FROM pending_intake_copy WHERE pet_id::text LIKE 'bb000000-%')
      IS DISTINCT FROM ARRAY['1','2','3'] THEN
    RAISE EXCEPTION 'Expected draft, published and held copies only';
  END IF;
  RAISE NOTICE 'All four linked records, requests, labels and versions unchanged. Three copies pending.';
END $$;
ROLLBACK;
