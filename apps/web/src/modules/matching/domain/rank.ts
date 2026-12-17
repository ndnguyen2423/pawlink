import type { MatchingCandidate as Candidate } from "../../pet/application/contracts";
import type { Criterion, Criteria } from "./criteria";

function compare(p: Candidate, c: Criterion) {
  switch (c.field) {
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
