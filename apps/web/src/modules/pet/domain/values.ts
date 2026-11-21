export const SPECIES = ["Dog", "Cat", "Other"] as const;
export const AGE_GROUPS = ["Baby", "Young", "Adult", "Senior"] as const;
export const SIZES = ["Small", "Medium", "Large"] as const;
export const LISTING_STATUSES = ["Draft", "Published", "Hidden"] as const;
export const AVAILABILITIES = [
  "Not Ready",
  "Available",
  "On Hold",
  "Adopted",
] as const;

export type Species = (typeof SPECIES)[number];
export type AgeGroup = (typeof AGE_GROUPS)[number];
export type Size = (typeof SIZES)[number];
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export type Availability = (typeof AVAILABILITIES)[number];
