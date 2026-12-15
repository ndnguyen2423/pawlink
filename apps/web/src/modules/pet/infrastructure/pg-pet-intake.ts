import { clientOf, type Tx } from "../../../shared/db/transaction";
import type { PetIntakeContract } from "../application/contracts";

export class PgPetIntake implements PetIntakeContract {
  async createFromIntake(
    tx: Tx,
    input: Parameters<PetIntakeContract["createFromIntake"]>[1],
  ) {
    const client = clientOf(tx);
    const inserted = await client.query<{ id: string }>(
      `INSERT INTO pets (id, shelter_id, name, species, description, listing_status, availability, intake_request_id)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, 'Draft', 'Not Ready', $5)
       ON CONFLICT (intake_request_id) DO NOTHING
       RETURNING id`,
      [
        input.shelterId,
        input.name,
        input.species,
        input.description,
        input.intakeRequestId,
      ],
    );
    if (inserted.rows[0]) return { petId: inserted.rows[0].id, created: true };
    const existing = await client.query<{ id: string }>(
      "SELECT id FROM pets WHERE intake_request_id = $1",
      [input.intakeRequestId],
    );
    return { petId: existing.rows[0]!.id, created: false };
  }
}
