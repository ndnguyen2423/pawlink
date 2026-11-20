import { isPubliclyVisible } from "../domain/public-pet";
import type { PublicPetDetail } from "../domain/public-pet";
import { PAGE_SIZE, type PublicPetPage, type PublicPetReader } from "./ports";
import {
  parseSearchParams,
  type ParamError,
  type RawParams,
} from "./search-params";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SearchResult =
  | {
      kind: "ok";
      items: PublicPetPage["items"];
      total: number;
      page: number;
      pageSize: number;
    }
  | { kind: "invalid"; errors: ParamError[] };

export async function searchPublicPets(
  reader: PublicPetReader,
  params: RawParams,
): Promise<SearchResult> {
  const parsed = parseSearchParams(params);
  if (!parsed.ok) return { kind: "invalid", errors: parsed.errors };
  const { items, total } = await reader.search(parsed.query);
  return {
    kind: "ok",
    items,
    total,
    page: parsed.query.page,
    pageSize: PAGE_SIZE,
  };
}

export type DetailResult =
  { kind: "found"; pet: PublicPetDetail } | { kind: "not_found" };

/**
 * One uniform not_found result covers missing, malformed and ineligible ids,
 * so callers cannot tell them apart.
 */
export async function getPublicPet(
  reader: PublicPetReader,
  id: string,
): Promise<DetailResult> {
  if (!UUID.test(id)) return { kind: "not_found" };
  const pet = await reader.findById(id.toLowerCase());
  if (pet === null || !isPubliclyVisible(pet.visibility)) {
    return { kind: "not_found" };
  }
  return { kind: "found", pet: pet.detail };
}
