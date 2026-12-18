import type { IllustrativePet, Species } from "../content/types";

export type SpeciesFilter = "all" | Species;

/**
 * Lowercases, trims, collapses spaces, and removes diacritics so that
 * "phu quoc" matches "Phú Quốc". The query is only ever compared as plain text.
 */
export function normalizeQuery(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function filterPets(
  pets: readonly IllustrativePet[],
  species: SpeciesFilter,
  query: string,
): IllustrativePet[] {
  const needle = normalizeQuery(query);
  return pets.filter((pet) => {
    if (species !== "all" && pet.species !== species) return false;
    if (!needle) return true;
    const haystack = normalizeQuery(`${pet.name} ${pet.breed} ${pet.area}`);
    return haystack.includes(needle);
  });
}
