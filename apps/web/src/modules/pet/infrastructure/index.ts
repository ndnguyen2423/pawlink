import { getPool } from "../../../shared/db/pool";
import { PgPublicPetReader } from "./pg-public-pet-reader";

export function publicPetReader(): PgPublicPetReader {
  return new PgPublicPetReader(getPool());
}
