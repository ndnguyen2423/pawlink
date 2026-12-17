import type { ShelterSummary } from "../../shelter/application/shelter-summary";
import type {
  AgeGroup,
  Availability,
  ListingStatus,
  Size,
  Species,
} from "./values";

/** Facts that decide whether a pet may appear in any public flow (BR-15). */
export interface PetVisibilityFacts {
  /** Earlier copies of private intake text must be reviewed before exposure. */
  needsCopyReview?: boolean;
  listingStatus: ListingStatus;
  availability: Availability;
}

/**
 * The single business rule for public visibility: the listing must be
 * Published and the pet must be Available. Draft, Hidden, Not Ready,
 * On Hold and Adopted are never public.
 */
export function isPubliclyVisible(facts: PetVisibilityFacts): boolean {
  return (
    !facts.needsCopyReview &&
    facts.listingStatus === "Published" &&
    facts.availability === "Available"
  );
}

export interface PetPhoto {
  url: string;
  altText: string;
}

/** Public catalogue card. Contains only public listing facts. */
export interface PublicPetSummary {
  id: string;
  name: string;
  species: Species;
  ageGroup: AgeGroup | null;
  size: Size | null;
  photo: PetPhoto | null;
  shelterName: string;
}

/** Public detail page content. Missing facts are null and shown as Unknown. */
export interface PublicPetDetail extends PublicPetSummary {
  breed: string | null;
  sex: "Female" | "Male" | null;
  description: string | null;
  traits: string[];
  photos: PetPhoto[];
  shelter: ShelterSummary;
}
