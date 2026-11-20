import { describe, expect, it } from "vitest";
import type { IllustrativePet } from "../content/types";
import { filterPets, normalizeQuery } from "./filter-pets";

const base = {
  ageLabel: "2 years",
  size: "medium",
  sex: "female",
  traits: ["Calm"],
  shelterId: "s",
  portrait: { src: "/x.webp", alt: "x", width: 10, height: 10 },
  backdrop: "cream",
} as const;

const pets: IllustrativePet[] = [
  {
    ...base,
    id: "a",
    name: "Mango",
    species: "dog",
    breed: "Phú Quốc Ridgeback–inspired mix",
    area: "District 7",
  },
  {
    ...base,
    id: "b",
    name: "Mochi",
    species: "cat",
    breed: "Longhair mix",
    area: "Riverside district",
  },
  {
    ...base,
    id: "c",
    name: "Maple",
    species: "cat",
    breed: "Domestic shorthair",
    area: "District 7",
  },
];

const ids = (list: IllustrativePet[]) => list.map((p) => p.id);

describe("filterPets", () => {
  it("returns everything for All and an empty query", () => {
    expect(ids(filterPets(pets, "all", ""))).toEqual(["a", "b", "c"]);
  });

  it("filters by species", () => {
    expect(ids(filterPets(pets, "cat", ""))).toEqual(["b", "c"]);
    expect(ids(filterPets(pets, "dog", ""))).toEqual(["a"]);
  });

  it("searches name, breed, and area, ignoring case", () => {
    expect(ids(filterPets(pets, "all", "MANGO"))).toEqual(["a"]);
    expect(ids(filterPets(pets, "all", "longhair"))).toEqual(["b"]);
    expect(ids(filterPets(pets, "all", "riverside"))).toEqual(["b"]);
    expect(ids(filterPets(pets, "all", "district 7"))).toEqual(["a", "c"]);
  });

  it("trims the query and treats only spaces as empty", () => {
    expect(ids(filterPets(pets, "all", "   mango  "))).toEqual(["a"]);
    expect(ids(filterPets(pets, "cat", "     "))).toEqual(["b", "c"]);
  });

  it("matches Vietnamese text without diacritics", () => {
    expect(ids(filterPets(pets, "all", "phu quoc"))).toEqual(["a"]);
  });

  it("combines species and search", () => {
    expect(ids(filterPets(pets, "cat", "district 7"))).toEqual(["c"]);
    expect(filterPets(pets, "dog", "mochi")).toEqual([]);
  });

  it("treats markup-like text as plain text", () => {
    expect(filterPets(pets, "all", "<img src=x onerror=alert(1)>")).toEqual([]);
    expect(normalizeQuery("<b>Mango</b>")).toBe("<b>mango</b>");
  });

  it("does not throw on very long input", () => {
    const long = "a".repeat(50_000);
    expect(() => filterPets(pets, "all", long)).not.toThrow();
    expect(filterPets(pets, "all", long)).toEqual([]);
  });
});
