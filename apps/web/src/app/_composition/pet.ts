import type pg from "pg";
import {
  PgRecordStore,
  encodePhoto,
} from "../../modules/pet/infrastructure/pg-records";

import { getPool } from "../../shared/db/pool";
import { createTransactionRunner } from "../../shared/db/transaction";
import { closeApplicationsForNotReady } from "../../modules/adoption/application/review";
import type { SetAvailabilityDeps } from "../../modules/pet/application/set-availability";
import {
  PgPetAvailability,
  PgShelterPetReader,
} from "../../modules/pet/infrastructure/pg-pet-availability";
import { buildAdoptionDeps } from "./adoption";

export function buildRecordDeps(pool: pg.Pool = getPool()) {
  return {
    list: new PgShelterPetReader(pool),
    store: new PgRecordStore(pool),
    run: createTransactionRunner(pool),
    encode: encodePhoto,
  };
}

/**
 * D2-A wiring: the pet context calls a hook before a pet On Hold becomes Not
 * Ready; the hook is adoption's closing of active applications, in the same
 * transaction.
 */
export function buildSetAvailabilityDeps(
  pool: pg.Pool = getPool(),
): SetAvailabilityDeps {
  const adoption = buildAdoptionDeps(pool);
  return {
    run: createTransactionRunner(pool),
    pets: new PgPetAvailability(),
    onNotReady: {
      onNotReadyWhileOnHold: (tx, petId, actorUserId) =>
        closeApplicationsForNotReady(adoption, tx, petId, actorUserId),
    },
  };
}
