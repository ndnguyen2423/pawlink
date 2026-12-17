import { getPool } from "../../shared/db/pool";
import { shelterGuidance } from "../../modules/shelter/application/guidance";
import { PgShelterDirectory } from "../../modules/shelter/infrastructure/pg-directory";
import { PgShelterPolicyReader } from "../../modules/shelter/infrastructure/pg-shelter-policy";

export function readGuidance(selected?: string) {
  const pool = getPool();
  return shelterGuidance(
    new PgShelterDirectory(pool),
    new PgShelterPolicyReader(pool),
    selected,
  );
}
