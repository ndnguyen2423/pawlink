import { getPool } from "../../shared/db/pool";
import { PgProfiles } from "../../modules/shelter/infrastructure/pg-profiles";

export const profiles = () => new PgProfiles(getPool());
