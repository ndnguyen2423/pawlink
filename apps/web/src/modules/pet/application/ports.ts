import type {
  PetVisibilityFacts,
  PublicPetDetail,
  PublicPetSummary,
} from "../domain/public-pet";
import type { AgeGroup, Size, Species } from "../domain/values";

export const PAGE_SIZE = 24;

export interface PublicPetQuery {
  keyword: string | null;
  species: Species[];
  ageGroups: AgeGroup[];
  sizes: Size[];
  page: number;
}

export interface PublicPetPage {
  items: PublicPetSummary[];
  total: number;
}

/**
 * Read port for public pets. Every implementation MUST return only
 * Published + Available pets; callers cannot widen that set.
 */
export interface PublicPetRecord {
  detail: PublicPetDetail;
  /** Returned so the domain rule is re-checked independently of the query. */
  visibility: PetVisibilityFacts;
}

export interface PublicPetReader {
  search(query: PublicPetQuery): Promise<PublicPetPage>;
  findById(id: string): Promise<PublicPetRecord | null>;
}
