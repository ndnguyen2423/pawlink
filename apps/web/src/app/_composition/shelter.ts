import { getPool } from "../../shared/db/pool";
import { PgProfiles } from "../../modules/shelter/infrastructure/pg-profiles";

import { createTransactionRunner } from "../../shared/db/transaction";
import { PgShelterPolicyReader } from "../../modules/shelter/infrastructure/pg-shelter-policy";

export const profiles = () => new PgProfiles(getPool());
export const policies = () => ({
  store: new PgShelterPolicyReader(getPool()),
  run: createTransactionRunner(getPool()),
});
