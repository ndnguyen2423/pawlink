import { describe, expect, it } from "vitest";
import { findForbiddenContent, findOldBrand } from "../lib/guards";
import { sizeLabel, speciesLabel } from "./labels";
import { matchingExample } from "./matching";
import { pets } from "./pets";

const pet = pets.find((p) => p.id === matchingExample.suggestion.petId);

describe("matching example", () => {
  it("suggests an existing illustrative dog", () => {
    expect(pet).toBeDefined();
    expect(pet?.species).toBe("dog");
  });

  it("explains only with facts recorded for that pet", () => {
    const recorded = new Set<string>([
      speciesLabel.dog,
      ...(pet?.traits ?? []),
      `Kích cỡ: ${pet ? sizeLabel[pet.size] : ""}`,
    ]);
    for (const fact of matchingExample.suggestion.knownFacts) {
      expect(
        recorded.has(fact),
        `${fact} is not recorded for ${pet?.name}`,
      ).toBe(true);
    }
  });

  it("marks at least one attribute as unknown, and it is unknown on the record", () => {
    const unknown = matchingExample.suggestion.unknownFacts;
    expect(unknown.length).toBeGreaterThanOrEqual(1);
    for (const attribute of unknown) {
      expect(pet?.unknownAttributes ?? []).toContain(attribute);
    }
  });

  it("splits criteria into required and preference", () => {
    const kinds = new Set(
      matchingExample.interpretedCriteria.map((c) => c.kind),
    );
    expect(kinds.has("required")).toBe(true);
    expect(kinds.has("preference")).toBe(true);
  });

  it("states the limits of AI", () => {
    const limits = matchingExample.limits.join(" ");
    expect(limits).toMatch(/không duyệt hay từ chối hồ sơ nhận nuôi/i);
    expect(limits).toMatch(/chỉ những bé đang sẵn sàng được nhận nuôi/i);
    expect(limits).toMatch(/trạm cứu hộ đưa ra mọi quyết định nhận nuôi/i);
  });

  it("contains no personal data, old brand, or forbidden claim", () => {
    const text = [
      matchingExample.request,
      matchingExample.suggestion.explanation,
      ...matchingExample.interpretedCriteria.map((c) => c.label),
      ...matchingExample.limits,
    ].join(" ");
    expect(text).not.toMatch(/@|\b\d{3}[-\s]?\d{3,4}\b/);
    expect(findOldBrand(text)).toEqual([]);
    expect(findForbiddenContent(text)).toEqual([]);
  });
});
