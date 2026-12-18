import type pg from "pg";
import { EDITABLE_NAME, REVIEW_JOIN, REVIEW_VERSION } from "./intake-copy-sql";
import sharp from "sharp";
import { clientOf, type Tx } from "../../../shared/db/transaction";
import type { RecordStore, StaffPet } from "../application/records";
import type { PetFacts } from "../domain/record";
import { PUBLIC_GATE_SQL } from "./pg-public-pet-reader";

export async function encodePhoto(data: Uint8Array) {
  try {
    const image = sharp(data, { limitInputPixels: 16000000, failOn: "error" });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format)) return null;
    return await image
      .rotate()
      .resize(1280, 1280, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return null;
  }
}

export class PgRecordStore implements RecordStore {
  constructor(private readonly pool: pg.Pool) {}
  async shelters(ids: readonly string[]) {
    return (
      await this.pool.query<{ id: string; name: string }>(
        "SELECT id,name FROM shelters WHERE id=ANY($1::uuid[]) ORDER BY name,id",
        [ids],
      )
    ).rows;
  }
  async read(id: string, shelters: readonly string[]) {
    const result = await this.pool.query<StaffPet>(
      `
 SELECT p.id,${REVIEW_VERSION} AS version,p.shelter_id AS "shelterId",${EDITABLE_NAME} AS name,p.species,p.breed,p.sex,
 r.pet_id IS NOT NULL AS "needsCopyReview",
 p.age_group AS "ageGroup",p.size,CASE WHEN r.copied_description THEN NULL ELSE p.description END AS description,p.traits,p.availability,p.listing_status AS "listingStatus",
 COALESCE((SELECT json_agg(json_build_object('id',f.id,'url',
 CASE WHEN f.image_webp IS NULL THEN f.url ELSE '/staff/pets/photos/' || f.id END,
 'altText',CASE WHEN p.intake_request_id IS NULL THEN f.alt_text ELSE ${EDITABLE_NAME} END) ORDER BY f.position,f.id) FROM pet_photos f WHERE f.pet_id=p.id),'[]') AS photos
 FROM pets p ${REVIEW_JOIN} WHERE p.id=$1 AND p.shelter_id=ANY($2::uuid[])`,
      [id, shelters],
    );
    return result.rows[0] ?? null;
  }
  async lock(tx: Tx, id: string, shelters: readonly string[]) {
    const r = await clientOf(tx).query<
      Pick<
        StaffPet,
        | "id"
        | "version"
        | "name"
        | "species"
        | "listingStatus"
        | "availability"
        | "needsCopyReview"
      >
    >(
      `SELECT p.id,${REVIEW_VERSION} AS version,${EDITABLE_NAME} AS name,p.species,p.availability,
       p.listing_status AS "listingStatus",r.pet_id IS NOT NULL AS "needsCopyReview"
       FROM pets p ${REVIEW_JOIN} WHERE p.id=$1 AND p.shelter_id=ANY($2::uuid[]) FOR UPDATE OF p`,
      [id, shelters],
    );
    return r.rows[0] ?? null;
  }
  async publish(tx: Tx, id: string, status: StaffPet["listingStatus"]) {
    await clientOf(tx).query(
      `UPDATE pets SET listing_status=$2,
      published_at=CASE WHEN $2='Published' THEN now() ELSE published_at END
      WHERE id=$1`,
      [id, status],
    );
  }
  async save(
    tx: Tx,
    target: { id: string } | { shelterId: string },
    facts: PetFacts,
    remove: string[],
    photo: Uint8Array | null,
  ) {
    const db = clientOf(tx);
    const values = [
      facts.name,
      facts.species,
      facts.breed,
      facts.ageGroup,
      facts.size,
      facts.sex,
      facts.description,
      facts.traits,
    ];
    // Always update the parent row, including for photo-only edits, to advance its version.
    const id = "id" in target ? target.id : crypto.randomUUID();
    if ("id" in target) {
      await db.query(
        `UPDATE pets SET name=$1,species=$2,breed=$3,age_group=$4,size=$5,sex=$6,description=$7,traits=$8,
         intake_copy_reviewed=(intake_request_id IS NOT NULL) WHERE id=$9`,
        [...values, id],
      );
    } else {
      await db.query(
        `INSERT INTO pets(name,species,breed,age_group,size,sex,description,traits,id,shelter_id,listing_status,availability)
 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'Draft','Not Ready')`,
        [...values, id, target.shelterId],
      );
    }
    if (remove.length)
      await db.query(
        "DELETE FROM pet_photos WHERE pet_id=$1 AND id=ANY($2::uuid[])",
        [id, remove],
      );
    if (photo) {
      const photoId = crypto.randomUUID();
      await db.query(
        `INSERT INTO pet_photos(id,pet_id,url,alt_text,image_webp,position)
 VALUES ($1,$2,$3,$4,$5,(SELECT COALESCE(max(position),-1)+1 FROM pet_photos WHERE pet_id=$2))`,
        [
          photoId,
          id,
          "/api/pet-photos/" + photoId,
          facts.name,
          Buffer.from(photo),
        ],
      );
    }
    return id;
  }
  async image(id: string, shelters: readonly string[] | null) {
    const gate = shelters ? "p.shelter_id=ANY($2::uuid[])" : PUBLIC_GATE_SQL;
    const r = await this.pool.query<{ image_webp: Buffer }>(
      `SELECT f.image_webp FROM pet_photos f JOIN pets p ON p.id=f.pet_id
 WHERE f.id=$1 AND f.image_webp IS NOT NULL AND ${gate}`,
      shelters ? [id, shelters] : [id],
    );
    return r.rows[0]?.image_webp ?? null;
  }
}
