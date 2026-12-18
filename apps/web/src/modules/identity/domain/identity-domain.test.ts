import { describe, expect, it } from "vitest";
import { hasWorkspace, isStaffOf, type Actor } from "./actor";
import {
  FORBIDDEN_REGISTRATION_KEYS,
  NAME_MAX,
  PASSWORD_MAX,
  PASSWORD_MIN,
  normalizeEmail,
  validateRegistration,
} from "./registration";

const valid = {
  email: " Lan@Example.TEST ",
  password: "correct-horse",
  displayName: "  Lan  ",
};

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeEmail(" Lan@Example.TEST ")).toBe("lan@example.test");
  });
});

describe("validateRegistration", () => {
  it("accepts valid input and normalizes it", () => {
    const r = validateRegistration(valid);
    expect(r).toEqual({
      ok: true,
      value: {
        email: "lan@example.test",
        password: "correct-horse",
        displayName: "Lan",
      },
    });
  });

  it("names every invalid field", () => {
    const r = validateRegistration({
      email: "nope",
      password: "short",
      displayName: " ",
    });
    expect(!r.ok && Object.keys(r.fields).sort()).toEqual([
      "displayName",
      "email",
      "password",
    ]);
  });

  it.each(["", "a@b", "a b@c.d", "@c.d", "a@@c.d"])(
    "rejects email %j",
    (email) => {
      expect(validateRegistration({ ...valid, email }).ok).toBe(false);
    },
  );

  it("enforces password length bounds", () => {
    expect(
      validateRegistration({ ...valid, password: "x".repeat(PASSWORD_MIN - 1) })
        .ok,
    ).toBe(false);
    expect(
      validateRegistration({ ...valid, password: "x".repeat(PASSWORD_MIN) }).ok,
    ).toBe(true);
    expect(
      validateRegistration({ ...valid, password: "x".repeat(PASSWORD_MAX + 1) })
        .ok,
    ).toBe(false);
  });

  it("enforces the name length bound", () => {
    expect(
      validateRegistration({ ...valid, displayName: "n".repeat(NAME_MAX + 1) })
        .ok,
    ).toBe(false);
  });

  it("forbids role and shelter keys", () => {
    for (const key of ["role", "shelterId", "isStaff"]) {
      expect(FORBIDDEN_REGISTRATION_KEYS).toContain(key);
    }
  });
});

describe("actor helpers", () => {
  const staff: Actor = {
    userId: "s",
    role: "Staff",
    displayName: "S",
    shelterIds: ["S1"],
  };
  const user: Actor = {
    userId: "u",
    role: "User",
    displayName: "U",
    shelterIds: [],
  };

  it("limits Staff to their shelters", () => {
    expect(isStaffOf(staff, "S1")).toBe(true);
    expect(isStaffOf(staff, "S2")).toBe(false);
    expect(isStaffOf(user, "S1")).toBe(false);
  });

  it("gives a workspace only to Staff with a membership", () => {
    expect(hasWorkspace(staff)).toBe(true);
    expect(hasWorkspace({ ...staff, shelterIds: [] })).toBe(false);
    expect(hasWorkspace(user)).toBe(false);
  });
});
