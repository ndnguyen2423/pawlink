-- Run with psql from the repository root on a disposable seeded test DB only.
-- All writes, including the migration replay, roll back.
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO intake_requests (id,user_id,shelter_id,kind,status,animal_name,species,description,simulated,received_at,received_by)
 SELECT ('ac000000-0000-4000-8000-00000000000'||x)::uuid,'a0000000-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111','Owner Surrender','Received','PrivateName91','Cat','PrivateNote91@example.test',true,now(),'b0000000-0000-4000-8000-000000000001'
 FROM generate_series(1,4) x;
INSERT INTO pets (id,shelter_id,intake_request_id,name,species,description,listing_status,availability)
 SELECT ('bc000000-0000-4000-8000-00000000000'||x)::uuid,'11111111-1111-4111-8111-111111111111',('ac000000-0000-4000-8000-00000000000'||x)::uuid,
 CASE WHEN x<3 THEN 'PrivateName91' ELSE 'StaffName' END,'Cat',
 CASE WHEN x=4 THEN 'StaffDescription' ELSE 'PrivateNote91@example.test' END,
 CASE WHEN x=1 THEN 'Draft' ELSE 'Published' END, CASE WHEN x=3 THEN 'On Hold' ELSE 'Available' END
 FROM generate_series(1,4) x;
INSERT INTO pet_photos (id,pet_id,url,alt_text,position)
 SELECT gen_random_uuid(),id,'/landing/images/art-bowl.webp','PrivateName91',1 FROM pets WHERE id::text like 'bc000000%' AND name='PrivateName91';
\i apps/web/db/migrations/0010_private_intake_copy.sql

DO $$
BEGIN
  IF (SELECT count(*) FROM pets p
      JOIN intake_requests i ON i.id = p.intake_request_id
      LEFT JOIN pet_photos f ON f.pet_id = p.id
      WHERE i.animal_name = 'PrivateName91' AND i.description = 'PrivateNote91@example.test'
        AND p.id::text LIKE 'bc000000-%'
        AND CASE right(p.id::text,1)
          WHEN '1' THEN p.name = '' AND p.description IS NULL AND f.alt_text = 'Ảnh thú cưng'
            AND p.listing_status = 'Draft' AND p.availability = 'Available'
          WHEN '2' THEN p.name = '' AND p.description IS NULL AND f.alt_text = 'Ảnh thú cưng'
            AND p.listing_status = 'Hidden' AND p.availability = 'Available'
          WHEN '3' THEN p.name = 'StaffName' AND p.description IS NULL
            AND p.listing_status = 'Hidden' AND p.availability = 'On Hold'
          WHEN '4' THEN p.name = 'StaffName' AND p.description = 'StaffDescription'
            AND p.listing_status = 'Published' AND p.availability = 'Available'
        END) <> 4 THEN
    RAISE EXCEPTION 'Legacy copy repair did not match all four cases';
  END IF;
  BEGIN
    UPDATE pets SET listing_status='Published' WHERE id='bc000000-0000-4000-8000-000000000001';
    RAISE EXCEPTION 'Unnamed publication accepted';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'Four legacy cases passed and unnamed publication was blocked';
  END;
END $$;
ROLLBACK;
