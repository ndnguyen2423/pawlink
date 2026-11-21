import { describe, expect, it } from "vitest";
import { isPubliclyVisible } from "./public-pet";
import { AVAILABILITIES, LISTING_STATUSES } from "./values";

describe("isPubliclyVisible", () => {
  it("is true only for Published + Available", () => {
    for (const listingStatus of LISTING_STATUSES) {
      for (const availability of AVAILABILITIES) {
        const expected =
          listingStatus === "Published" && availability === "Available";
        expect(isPubliclyVisible({ listingStatus, availability })).toBe(
          expected,
        );
      }
    }
  });

  it.each([
    ["Published", "On Hold"],
    ["Published", "Not Ready"],
    ["Published", "Adopted"],
    ["Draft", "Available"],
    ["Hidden", "Available"],
  ] as const)("rejects %s + %s", (listingStatus, availability) => {
    expect(isPubliclyVisible({ listingStatus, availability })).toBe(false);
  });
});
