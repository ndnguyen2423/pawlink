import type pg from "pg";
import type {
  MatchingCandidate,
  MatchingCandidateReader,
} from "../application/contracts";
import type { PublicPetDetail, PublicPetSummary } from "../domain/public-pet";
import {
  PAGE_SIZE,
  type PublicPetPage,
  type PublicPetQuery,
  type PublicPetReader,
  type PublicPetRecord,
} from "../application/ports";
import type {
  AgeGroup,
  Availability,
  ListingStatus,
  Size,
  Species,
} from "../domain/values";

/**
 * The public visibility gate (BR-15). It is a fixed predicate shared by the
 * list, count and detail queries; user input is only ever ANDed after it.
 */
export const PUBLIC_GATE_SQL = `p.listing_status = 'Published' AND p.availability = 'Available'
   AND NOT EXISTS (SELECT 1 FROM pending_intake_copy r WHERE r.pet_id=p.id)`;

/** Escapes LIKE wildcards so a keyword is matched as literal text. */
export function escapeLike(keyword: string): string {
  return keyword.replace(/[\\%_]/g, (c) => `\\${c}`);
}

interface SummaryRow {
  id: string;
  name: string;
  species: Species;
  age_group: AgeGroup | null;
  size: Size | null;
  shelter_name: string;
  photo_url: string | null;
  photo_alt: string | null;
}

interface DetailRow extends SummaryRow {
  breed: string | null;
  sex: "Female" | "Male" | null;
  description: string | null;
  traits: string[];
  listing_status: ListingStatus;
  availability: Availability;
  shelter_id: string;
  policy_url: string | null;
}

// Early uploads used the private intake name as alt text. Resolve labels
// from the same public snapshot for both cover and detail, even after a rename.
const PUBLIC_PHOTOS = `
  SELECT f.id, f.position, f.url,
         CASE WHEN p.intake_request_id IS NULL THEN f.alt_text ELSE p.name END AS alt_text
  FROM pet_photos f WHERE f.pet_id = p.id`;

const FIRST_PHOTO_JOIN = `LEFT JOIN LATERAL (
  ${PUBLIC_PHOTOS} ORDER BY position, id LIMIT 1
) ph ON true`;

function toSummary(row: SummaryRow): PublicPetSummary {
  return {
    id: row.id,
    name: row.name,
    species: row.species,
    ageGroup: row.age_group,
    size: row.size,
    photo:
      row.photo_url === null
        ? null
        : { url: row.photo_url, altText: row.photo_alt ?? "" },
    shelterName: row.shelter_name,
  };
}

export class PgPublicPetReader
  implements PublicPetReader, MatchingCandidateReader
{
  constructor(private readonly pool: pg.Pool) {}

  async eligibleCandidates(): Promise<MatchingCandidate[]> {
    const result = await this.pool.query<MatchingCandidate>(
      `SELECT p.id, p.name, p.species, p.age_group AS "ageGroup", p.size, p.traits
          FROM pets p WHERE ${PUBLIC_GATE_SQL}
          ORDER BY p.id`,
    );
    return result.rows;
  }

  async search(query: PublicPetQuery): Promise<PublicPetPage> {
    const conditions: string[] = [PUBLIC_GATE_SQL];
    const params: unknown[] = [];
    const add = (sql: (n: number) => string, value: unknown) => {
      params.push(value);
      conditions.push(sql(params.length));
    };

    if (query.species.length > 0) {
      add((n) => `p.species = ANY($${n})`, query.species);
    }
    if (query.ageGroups.length > 0) {
      add((n) => `p.age_group = ANY($${n})`, query.ageGroups);
    }
    if (query.sizes.length > 0) {
      add((n) => `p.size = ANY($${n})`, query.sizes);
    }
    if (query.keyword !== null) {
      add(
        (n) =>
          `(p.name ILIKE $${n} ESCAPE '\\' OR p.breed ILIKE $${n} ESCAPE '\\' OR p.description ILIKE $${n} ESCAPE '\\')`,
        `%${escapeLike(query.keyword)}%`,
      );
    }
    const where = conditions.join(" AND ");

    const count = await this.pool.query<{ total: number }>(
      `SELECT count(*)::int AS total FROM pets p WHERE ${where}`,
      params,
    );
    const total = count.rows[0]?.total ?? 0;

    const limitIndex = params.length + 1;
    const rows = await this.pool.query<SummaryRow>(
      `SELECT p.id, p.name, p.species, p.age_group, p.size,
              s.name AS shelter_name, ph.url AS photo_url, ph.alt_text AS photo_alt
         FROM pets p
         JOIN shelters s ON s.id = p.shelter_id
         ${FIRST_PHOTO_JOIN}
        WHERE ${where}
        ORDER BY p.published_at DESC, p.id
        LIMIT $${limitIndex} OFFSET $${limitIndex + 1}`,
      [...params, PAGE_SIZE, (query.page - 1) * PAGE_SIZE],
    );
    return { items: rows.rows.map(toSummary), total };
  }

  async findById(id: string): Promise<PublicPetRecord | null> {
    // One statement gives eligibility and all ordered photos the same snapshot.
    // LEFT JOIN also retains eligible pets without a photo.
    const result = await this.pool.query<DetailRow>(
      `SELECT p.id, p.name, p.species, p.age_group, p.size, p.breed, p.sex,
              p.description, p.traits, p.listing_status, p.availability,
              s.id AS shelter_id, s.name AS shelter_name, s.policy_url,
              ph.url AS photo_url, ph.alt_text AS photo_alt
         FROM pets p
         JOIN shelters s ON s.id = p.shelter_id
         LEFT JOIN LATERAL (${PUBLIC_PHOTOS}) ph ON true
        WHERE p.id = $1 AND ${PUBLIC_GATE_SQL}
        ORDER BY ph.position, ph.id`,
      [id],
    );
    const row = result.rows[0];
    if (!row) return null;

    const detail: PublicPetDetail = {
      ...toSummary(row),
      breed: row.breed,
      sex: row.sex,
      description: row.description,
      traits: row.traits,
      photos: result.rows.flatMap((photo) =>
        photo.photo_url === null
          ? []
          : [{ url: photo.photo_url, altText: photo.photo_alt ?? "" }],
      ),
      shelter: {
        id: row.shelter_id,
        name: row.shelter_name,
        policyUrl: row.policy_url,
      },
    };
    return {
      detail,
      visibility: {
        listingStatus: row.listing_status,
        availability: row.availability,
      },
    };
  }
}
