import type { MatchingCandidate as Candidate } from "../../pet/application/contracts";
import type { Criterion, Criteria } from "./criteria";

// A breed can describe another animal ("Chó săn thỏ"). Only a leading
// kind on an Other record is evidence. Narrow terms never match the wider class.
const kindWords: Record<string, RegExp> = {
  bird: /^(?:vẹt|chim|parrot|bird)(?:\s|$)/u,
  parrot: /^(?:(?:chim )?vẹt|parrot)(?:\s|$)/u,
  rabbit: /^(?:thỏ|rabbit|bunny)(?:\s|$)/u,
  hamster: /^(?:chuột )?hamster(?:\s|$)/u,
  mouse: /^chuột(?:\s|$)/u,
  turtle: /^(?:rùa|turtle)(?:\s|$)/u,
  fish: /^(?:cá(?! (?:sấu|voi|heo|nhân)(?:\s|$))|fish)(?:\s|$)/u,
};
function compare(p: Candidate, c: Criterion) {
  switch (c.field) {
    case "kind": {
      if (p.species !== "Other") return "no";
      const breed = p.breed
        ?.trim()
        .normalize()
        .toLowerCase()
        .replace(/\s+/gu, " ");
      if (!breed) return "unknown";
      if (kindWords[c.value]?.test(breed)) return "yes";
      return Object.values(kindWords).some((pattern) => pattern.test(breed))
        ? "no"
        : "unknown";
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
