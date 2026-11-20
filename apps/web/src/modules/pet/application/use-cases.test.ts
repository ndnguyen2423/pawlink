import { describe, expect, it } from "vitest";
import type { PublicPetDetail } from "../domain/public-pet";
import type { PublicPetReader, PublicPetRecord } from "./ports";
import { getPublicPet, searchPublicPets } from "./use-cases";

const detail: PublicPetDetail = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Mochi",
  species: "Dog",
  ageGroup: null,
  size: null,
  photo: null,
  shelterName: "Test Shelter",
  breed: null,
  sex: null,
  description: null,
  traits: [],
  photos: [],
  shelter: { id: "s", name: "Test Shelter", policyUrl: null },
};

function readerReturning(record: PublicPetRecord | null): PublicPetReader {
  return {
    search: async () => ({ items: [], total: 0 }),
    findById: async () => record,
  };
}

describe("getPublicPet", () => {
  it("returns not_found for a malformed id without touching the reader", async () => {
    let called = false;
    const reader: PublicPetReader = {
      search: async () => ({ items: [], total: 0 }),
      findById: async () => {
        called = true;
        return null;
      },
    };
    expect(await getPublicPet(reader, "not-a-uuid")).toEqual({
      kind: "not_found",
    });
    expect(called).toBe(false);
  });

  it("returns not_found when the reader finds nothing", async () => {
    expect(await getPublicPet(readerReturning(null), detail.id)).toEqual({
      kind: "not_found",
    });
  });

  it("re-checks the domain rule even if a reader returns an ineligible row", async () => {
    const reader = readerReturning({
      detail,
      visibility: { listingStatus: "Published", availability: "On Hold" },
    });
    expect(await getPublicPet(reader, detail.id)).toEqual({
      kind: "not_found",
    });
  });

  it("returns the pet when eligible", async () => {
    const reader = readerReturning({
      detail,
      visibility: { listingStatus: "Published", availability: "Available" },
    });
    expect(await getPublicPet(reader, detail.id)).toEqual({
      kind: "found",
      pet: detail,
    });
  });
});

describe("searchPublicPets", () => {
  it("returns validation errors and does not query on invalid input", async () => {
    let called = false;
    const reader: PublicPetReader = {
      search: async () => {
        called = true;
        return { items: [], total: 0 };
      },
      findById: async () => null,
    };
    const r = await searchPublicPets(reader, { species: "Dragon" });
    expect(r.kind).toBe("invalid");
    expect(called).toBe(false);
  });
});
