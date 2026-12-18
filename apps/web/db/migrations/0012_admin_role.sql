-- PAW-114: a platform administrator. The role check is widened, never narrowed,
-- so the previous release (which only writes User and Staff) keeps working on it.
ALTER TABLE users DROP CONSTRAINT users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('User', 'Staff', 'Admin'));
