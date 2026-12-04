import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password-hash.mjs";

describe("scrypt password hashing", () => {
  it("does not store the password", async () => {
    const hash = await hashPassword("correct-horse");
    expect(hash).not.toContain("correct-horse");
    expect(hash.startsWith("scrypt$")).toBe(true);
  });

  it("gives a different stored value for the same password (random salt)", async () => {
    const [a, b] = await Promise.all([
      hashPassword("same-password"),
      hashPassword("same-password"),
    ]);
    expect(a).not.toBe(b);
  });

  it("verifies the right password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct-horse");
    expect(await verifyPassword("correct-horse", hash)).toBe(true);
    expect(await verifyPassword("wrong-horse", hash)).toBe(false);
  });

  it.each([
    "",
    "plain",
    "scrypt$x$y$z$a$b",
    "scrypt$16384$8$1$$",
    "bcrypt$1$2$3$4$5",
  ])("returns false for a malformed stored value %j", async (stored) => {
    expect(await verifyPassword("anything", stored)).toBe(false);
  });
});
