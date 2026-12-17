import type pg from "pg";
import { EDITABLE_NAME, REVIEW_JOIN, REVIEW_VERSION } from "./intake-copy-sql";
import { clientOf, type Tx } from "../../../shared/db/transaction";
import type {
  PetAvailabilityContract,
  PetLock,
  PetSummaryReader,
  PetSummaryView,
} from "../application/contracts";
import { isPubliclyVisible } from "../domain/public-pet";
import type { Availability, ListingStatus } from "../domain/values";

interface LockRow {
  pending_review: boolean;
  version: string;
  id: string;
  shelter_id: string;
  name: string;
  availability: Availability;
  listing_status: ListingStatus;
}

const toLock = (row: LockRow): PetLock => ({
  petId: row.id,
  version: row.version,
  shelterId: row.shelter_id,
  name: row.name,
  availability: row.availability,
  openToApplications: isPubliclyVisible({
    needsCopyReview: row.pending_review,
    listingStatus: row.listing_status,
    availability: row.availability,
  }),
});

const LOCK_FIELDS = `p.id, ${REVIEW_VERSION} AS version, p.shelter_id, ${EDITABLE_NAME} AS name,
  p.availability, p.listing_status, r.pet_id IS NOT NULL AS pending_review`;

async function lock(
  tx: Tx,
  petId: string,
  mode: "SHARE" | "UPDATE",
): Promise<PetLock | null> {
  const r = await clientOf(tx).query<LockRow>(
    `SELECT ${LOCK_FIELDS}
       FROM pets p ${REVIEW_JOIN} WHERE p.id = $1 FOR ${mode} OF p`,
    [petId],
  );
  return r.rows[0] ? toLock(r.rows[0]) : null;
}

/** Moves availability only when the pet is currently in one of the allowed source states. */
async function move(
  tx: Tx,
  petId: string,
  from: readonly Availability[],
  to: Availability,
): Promise<boolean> {
  const r = await clientOf(tx).query(
    "UPDATE pets SET availability = $3 WHERE id = $1 AND availability = ANY($2::text[])",
    [petId, from, to],
  );
  return (r.rowCount ?? 0) === 1;
}

export class PgPetAvailability implements PetAvailabilityContract {
  lockForApplication(tx: Tx, petId: string) {
    return lock(tx, petId, "SHARE");
  }
  lockForUpdate(tx: Tx, petId: string) {
    return lock(tx, petId, "UPDATE");
  }
  async recordChange(
    tx: Tx,
    pet: PetLock,
    actorId: string,
    target: Availability,
    reason: string,
  ) {
    await clientOf(tx).query(
      "INSERT INTO pet_availability_events(pet_id,actor_id,previous,current_state,reason) VALUES ($1,$2,$3,$4,$5)",
      [pet.petId, actorId, pet.availability, target, reason || null],
    );
  }
  hold(tx: Tx, petId: string) {
    return move(tx, petId, ["Available"], "On Hold");
  }
  release(tx: Tx, petId: string) {
    return move(tx, petId, ["On Hold"], "Available");
  }
  markAdopted(tx: Tx, petId: string) {
    return move(tx, petId, ["On Hold"], "Adopted");
  }
  markNotReady(tx: Tx, petId: string) {
    return move(tx, petId, ["Available", "On Hold"], "Not Ready");
  }
  markAvailable(tx: Tx, petId: string) {
    return move(tx, petId, ["Not Ready"], "Available");
  }
}

export class PgPetSummaryReader implements PetSummaryReader {
  constructor(private readonly pool: pg.Pool) {}

  async summaries(petIds: readonly string[]): Promise<PetSummaryView[]> {
    if (petIds.length === 0) return [];
    const r = await this.pool.query<LockRow>(
      `SELECT ${LOCK_FIELDS} FROM pets p ${REVIEW_JOIN} WHERE p.id = ANY($1::uuid[])`,
      [petIds],
    );
    return r.rows.map((row) => ({
      id: row.id,
      name: row.name,
      publiclyVisible: toLock(row).openToApplications,
    }));
  }
}

export class PgShelterPetReader {
  constructor(private readonly pool: pg.Pool) {}

  async listForShelters(shelterIds: readonly string[]) {
    const r = await this.pool.query<{
      id: string;
      name: string;
      availability: Availability;
      listing_status: ListingStatus;
      pending_review: boolean;
    }>(
      `SELECT p.id, ${EDITABLE_NAME} AS name, p.availability, p.listing_status, r.pet_id IS NOT NULL AS pending_review FROM pets p ${REVIEW_JOIN}
        WHERE p.shelter_id = ANY($1::uuid[]) ORDER BY name, id`,
      [shelterIds],
    );
    return r.rows.map((row) => ({
      id: row.id,
      name: row.name,
      availability: row.availability,
      listingStatus: row.listing_status,
      needsCopyReview: row.pending_review,
    }));
  }
}
