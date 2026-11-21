import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safe-redirect";

describe("safeNextPath", () => {
  it("keeps same-origin relative paths with query strings", () => {
    expect(safeNextPath("/pets/123")).toBe("/pets/123");
    expect(safeNextPath("/discover?q=mochi&species=Dog")).toBe(
      "/discover?q=mochi&species=Dog",
    );
  });

  it.each([
    "https://evil.example/pets/1",
    "http://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "pets/1",
    "/ok\nSet-Cookie: x=1",
    "",
  ])("falls back for %j", (value) => {
    expect(safeNextPath(value)).toBe("/discover");
  });

  it("falls back when missing", () => {
    expect(safeNextPath(undefined)).toBe("/discover");
  });
});
