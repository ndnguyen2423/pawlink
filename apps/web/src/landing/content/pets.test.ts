import { describe, expect, it } from "vitest";
import { findForbiddenContent, findOldBrand } from "../lib/guards";
import { pets } from "./pets";
import { shelters } from "./shelters";

describe("illustrative pets", () => {
  it("holds 4 to 8 items and includes at least one dog and one cat", () => {
    expect(pets.length).toBeGreaterThanOrEqual(4);
    expect(pets.length).toBeLessThanOrEqual(8);
    expect(pets.some((p) => p.species === "dog")).toBe(true);
    expect(pets.some((p) => p.species === "cat")).toBe(true);
  });

  it("ships exactly 8 pets: 4 dogs and 4 cats", () => {
    // Fails if the count changes without a spec update (FR-013).
    expect(pets).toHaveLength(8);
    expect(pets.filter((p) => p.species === "dog")).toHaveLength(4);
    expect(pets.filter((p) => p.species === "cat")).toHaveLength(4);
  });

  it("uses a different illustration for every pet and unique ids", () => {
    expect(new Set(pets.map((p) => p.portrait.src)).size).toBe(pets.length);
    expect(new Set(pets.map((p) => p.id)).size).toBe(pets.length);
  });

  it("keeps each field within its allowed values", () => {
    for (const p of pets) {
      expect(["dog", "cat"]).toContain(p.species);
      expect(["small", "medium", "large"]).toContain(p.size);
      expect(["female", "male"]).toContain(p.sex);
      expect(p.traits.length).toBeGreaterThanOrEqual(1);
      expect(p.traits.length).toBeLessThanOrEqual(3);
      expect(p.portrait.alt.length).toBeGreaterThan(10);
    }
  });

  it("references an existing shelter", () => {
    const ids = new Set(shelters.map((s) => s.id));
    for (const p of pets) expect(ids.has(p.shelterId)).toBe(true);
  });

  it("has no status, applicant, or favorite field", () => {
    const forbiddenKeys = [
      "status",
      "availability",
      "listing",
      "applicants",
      "applicantCount",
      "saved",
      "favorite",
    ];
    for (const p of pets) {
      for (const key of forbiddenKeys) expect(p).not.toHaveProperty(key);
    }
  });

  it("uses no old brand name or forbidden state in any visible text", () => {
    for (const p of pets) {
      const text = [
        p.name,
        p.breed,
        p.ageLabel,
        p.area,
        p.portrait.alt,
        ...p.traits,
        ...(p.unknownAttributes ?? []),
      ].join(" ");
      expect(findOldBrand(text)).toEqual([]);
      expect(findForbiddenContent(text)).toEqual([]);
    }
    for (const s of shelters) {
      const text = [s.name, s.area, s.policySummary].join(" ");
      expect(findOldBrand(text)).toEqual([]);
      expect(findForbiddenContent(text)).toEqual([]);
    }
  });
});
