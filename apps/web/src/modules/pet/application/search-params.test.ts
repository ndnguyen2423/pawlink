import { describe, expect, it } from "vitest";
import { MAX_KEYWORD_LENGTH, parseSearchParams } from "./search-params";

describe("parseSearchParams", () => {
  it("returns defaults for empty input", () => {
    expect(parseSearchParams({})).toEqual({
      ok: true,
      query: { keyword: null, species: [], ageGroups: [], sizes: [], page: 1 },
    });
  });

  it("trims the keyword and treats blank as none", () => {
    const a = parseSearchParams({ q: "  moch  " });
    expect(a.ok && a.query.keyword).toBe("moch");
    const b = parseSearchParams({ q: "   " });
    expect(b.ok && b.query.keyword).toBeNull();
  });

  it("accepts a keyword of exactly the maximum length and rejects longer", () => {
    expect(parseSearchParams({ q: "a".repeat(MAX_KEYWORD_LENGTH) }).ok).toBe(
      true,
    );
    const r = parseSearchParams({ q: "a".repeat(MAX_KEYWORD_LENGTH + 1) });
    expect(r.ok).toBe(false);
  });

  it("supports repeated filter values and removes duplicates", () => {
    const r = parseSearchParams({
      species: ["Dog", "Cat", "Dog"],
      size: "Small",
    });
    expect(r.ok && r.query.species).toEqual(["Dog", "Cat"]);
    expect(r.ok && r.query.sizes).toEqual(["Small"]);
  });

  it("rejects unsupported enum values", () => {
    const r = parseSearchParams({
      species: "Dragon",
      age: "Ancient",
      size: "Huge",
    });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.errors.map((e) => e.field).sort()).toEqual([
      "age",
      "size",
      "species",
    ]);
  });

  it.each(["0", "-1", "1.5", "abc", "10001", "1e3"])(
    "rejects page %s",
    (page) => {
      expect(parseSearchParams({ page }).ok).toBe(false);
    },
  );

  it("ignores status-like parameters so the gate cannot be widened", () => {
    const r = parseSearchParams({
      availability: "On Hold",
      listing: "Draft",
      status: "all",
    });
    expect(r).toEqual({
      ok: true,
      query: { keyword: null, species: [], ageGroups: [], sizes: [], page: 1 },
    });
  });
});
