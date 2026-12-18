import { expect, it, vi } from "vitest";
import { match, type Model } from "./match";
import type { MatchingCandidate } from "../../pet/application/contracts";

const actor = {
  userId: "test",
  role: "User" as const,
  displayName: "Private name",
  shelterIds: [],
};
const base: MatchingCandidate = {
  id: "000",
  name: "Base",
  species: "Other",
  ageGroup: "Adult",
  size: "Small",
  traits: [],
};
const parrot = { ...base, id: "012", name: "Mít", breed: "Vẹt nhỏ" };
const rabbit = {
  ...base,
  id: "011",
  name: "Cà Rốt",
  ageGroup: "Young" as const,
  breed: "Thỏ tai cụp",
};
const cat: MatchingCandidate = {
  ...base,
  id: "005",
  name: "Patches",
  species: "Cat",
  breed: "Mèo ta tam thể",
};
const model: Model = {
  extract: async (hints) =>
    Object.fromEntries(hints.map((_, i) => ["c" + i, "required"])),
  explain: async (groups) =>
    Object.fromEntries(groups.map((_, i) => ["c" + i, "f0"])),
};

it("finds the parrot, and not the rabbit, for a request for a bird", async () => {
  const result = await match(
    actor,
    "Tôi cần chim nhỏ",
    async () => [cat, rabbit, parrot],
    model,
  );
  expect(result).toMatchObject({
    kind: "ok",
    criteria: {
      required: [{ field: "kind", value: "bird" }, { value: "Small" }],
    },
    items: [{ id: "012", name: "Mít" }],
  });
});

it("also understands vẹt and thỏ", async () => {
  const bird = await match(
    actor,
    "Tôi cần vẹt",
    async () => [rabbit, parrot],
    model,
  );
  expect(bird).toMatchObject({ kind: "ok", items: [{ id: "012" }] });
  const bunny = await match(
    actor,
    "Tôi cần thỏ",
    async () => [rabbit, parrot],
    model,
  );
  expect(bunny).toMatchObject({ kind: "ok", items: [{ id: "011" }] });
});

it("returns an empty result, not a clarification, for an animal nobody lists", async () => {
  const read = vi.fn(async () => [cat, rabbit, parrot]);
  const result = await match(actor, "Tôi cần hamster", read, model);
  expect(result).toMatchObject({ kind: "ok", items: [] });
  expect(read).toHaveBeenCalled();
});

it("does not guess the kind of a pet with no recorded breed", async () => {
  const result = await match(
    actor,
    "Tôi cần chim",
    async () => [{ ...base, id: "013", name: "Unknown" }],
    model,
  );
  expect(result).toMatchObject({ kind: "ok", items: [] });
});
