import type { MatchingCandidate as Candidate } from "../../pet/application/contracts";
import type { Criterion, Criteria } from "./criteria";

// A kind is verified only from the recorded breed text of the pet.
const kindWords: Record<string, RegExp> = {
  bird: /(?<!\p{L})(?:vẹt|chim|parrot|bird)(?!\p{L})/u,
  rabbit: /(?<!\p{L})(?:thỏ|rabbit|bunny)(?!\p{L})/u,
  hamster: /(?<!\p{L})(?:hamster|chuột)(?!\p{L})/u,
  turtle: /(?<!\p{L})(?:rùa|turtle)(?!\p{L})/u,
  fish: /(?<!\p{L})(?:cá|fish)(?!\p{L})/u,
};
function compare(p: Candidate, c: Criterion) {
  switch (c.field) {
    case "kind": {
      const breed = p.breed?.trim().normalize().toLowerCase();
      if (!breed) return "unknown";
      return kindWords[c.value]?.test(breed) ? "yes" : "no";
    }
    case "species":
    case "size":
    case "age": {
      const value = p[c.field === "age" ? "ageGroup" : c.field];
      return value === null ? "unknown" : value === c.value ? "yes" : "no";
    }
    case "trait":
      return p.traits.some(
        (t) => t.trim().normalize().toLowerCase() === c.value.toLowerCase(),
      )
        ? "yes"
        : "unknown";
    default:
      return "unknown";
  }
}
export function rank(pets: Candidate[], criteria: Criteria) {
  const preferences = Array.from(
    new Map(
      criteria.preferred.map((c) => [c.field + ":" + c.value, c]),
    ).values(),
  );
  return pets
    .filter((p) => criteria.required.every((c) => compare(p, c) === "yes"))
    .map((p) => {
      const matched = preferences.filter((c) => compare(p, c) === "yes");
      const reasons = [...criteria.required, ...matched].map((c) => c.label);
      if (!reasons.length)
        reasons.push(
          ({ Cat: "Mèo", Dog: "Chó" } as Record<string, string>)[p.species] ??
            "Loài khác",
        );
      return {
        id: p.id,
        name: p.name,
        reasons,
        score: matched.length,
        unknown: preferences
          .filter((c) => compare(p, c) === "unknown")
          .map((c) => c.label),
      };
    })
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
