import { describe, expect, it, vi } from "vitest";
import { changePassword, type PasswordStore } from "./change-password";
import type { PasswordHasher } from "./ports";

const user = {
  userId: "u1",
  role: "User" as const,
  displayName: "Phương",
  shelterIds: [],
};
const staff = { ...user, role: "Staff" as const, shelterIds: ["s1"] };

function setup(stored: string | null = "hash:old-password") {
  const store: PasswordStore = {
    hashOf: vi.fn(async () => stored),
    replace: vi.fn(async () => true),
  };
  const hasher: PasswordHasher = {
    hash: async (p) => "hash:" + p,
    verify: async (p, h) => h === "hash:" + p,
  };
  const delay = vi.fn(async () => {});
  return {
    store,
    run: (
      actor: typeof user | typeof staff | null,
      fields: [string, unknown][],
      keep: string | undefined = "tok",
    ) =>
      changePassword(
        { store, hasher, failureDelay: delay },
        actor,
        fields,
        keep,
      ),
    delay,
  };
}
const form = (c: unknown, n: unknown, f: unknown): [string, unknown][] => [
  ["currentPassword", c],
  ["newPassword", n],
  ["confirmPassword", f],
];

describe("changePassword", () => {
  it("changes the password and keeps only the calling session", async () => {
    const t = setup();
    expect(
      await t.run(
        user,
        form("old-password", "new-password-1", "new-password-1"),
      ),
    ).toBe("changed");
    expect(t.store.replace).toHaveBeenCalledWith(
      "u1",
      "hash:new-password-1",
      "tok",
    );
  });

  it("is only for a signed-in User", async () => {
    const t = setup();
    expect(await t.run(null, form("a", "b".repeat(8), "b".repeat(8)))).toBe(
      "denied",
    );
    expect(await t.run(staff, form("a", "b".repeat(8), "b".repeat(8)))).toBe(
      "denied",
    );
    expect(t.store.hashOf).not.toHaveBeenCalled();
  });

  it("refuses a wrong current password after a pause and changes nothing", async () => {
    const t = setup();
    expect(
      await t.run(
        user,
        form("not-it-at-all", "new-password-1", "new-password-1"),
      ),
    ).toBe("wrong_password");
    expect(t.delay).toHaveBeenCalledOnce();
    expect(t.store.replace).not.toHaveBeenCalled();
  });

  it.each([
    ["too short", form("old-password", "short", "short"), "invalid"],
    [
      "too long",
      form("old-password", "x".repeat(129), "x".repeat(129)),
      "invalid",
    ],
    ["not a string", form("old-password", 12345678, 12345678), "invalid"],
    [
      "mismatch",
      form("old-password", "new-password-1", "new-password-2"),
      "mismatch",
    ],
    [
      "same as current",
      form("old-password", "old-password", "old-password"),
      "same",
    ],
    [
      "missing field",
      [["currentPassword", "old-password"]] as [string, unknown][],
      "invalid",
    ],
    [
      "extra field",
      [
        ...form("old-password", "new-password-1", "new-password-1"),
        ["role", "Staff"],
      ] as [string, unknown][],
      "invalid",
    ],
  ] as const)(
    "rejects %s without touching the account",
    async (_name, fields, expected) => {
      const t = setup();
      expect(await t.run(user, fields as [string, unknown][])).toBe(expected);
      expect(t.store.replace).not.toHaveBeenCalled();
    },
  );

  it("answers denied when the account is no longer an active User", async () => {
    expect(
      await setup(null).run(
        user,
        form("old-password", "new-password-1", "new-password-1"),
      ),
    ).toBe("denied");
  });
});
