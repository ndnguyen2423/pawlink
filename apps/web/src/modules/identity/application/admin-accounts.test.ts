import { describe, expect, it, vi } from "vitest";
import {
  assignStaff,
  changeStatus,
  createStaffAccount,
  listAccounts,
  revokeStaff,
  type AdminAccountStore,
} from "./admin-accounts";
import type { Actor } from "../domain/actor";

const ID = "a0000000-0000-4000-8000-000000000001";
const SHELTER = "11111111-1111-4111-8111-111111111111";
const admin: Actor = {
  userId: "c0000000-0000-4000-8000-000000000001",
  role: "Admin",
  displayName: "Admin",
  shelterIds: [],
};
const user: Actor = { ...admin, role: "User", userId: ID };
const staff: Actor = { ...admin, role: "Staff", shelterIds: [SHELTER] };
const hasher = {
  hash: async (p: string) => "hash:" + p,
  verify: async () => true,
};

function store(): AdminAccountStore {
  return {
    list: vi.fn(async () => []),
    setStatus: vi.fn(async () => true),
    createStaff: vi.fn(async () => "created" as const),
    addMembership: vi.fn(async () => "added" as const),
    revokeMembership: vi.fn(async () => true),
  };
}
const form = (over: Record<string, string> = {}): [string, unknown][] =>
  Object.entries({
    email: " Nhan.Vien@Example.test ",
    displayName: " Nhân viên ",
    password: "mat-khau-1234",
    shelterId: SHELTER,
    ...over,
  });

describe.each([
  ["a guest", null],
  ["a User", user],
  ["Staff", staff],
])("%s", (_label, actor) => {
  it("cannot use any administrator action", async () => {
    const s = store();
    expect(await listAccounts(s, actor)).toBeNull();
    expect(await changeStatus(s, actor, ID, "Disabled")).toBe("denied");
    expect(
      await createStaffAccount({ store: s, hasher }, actor, form()),
    ).toEqual({ kind: "denied" });
    expect(await assignStaff(s, actor, ID, SHELTER)).toBe("denied");
    expect(await revokeStaff(s, actor, ID, SHELTER)).toBe("denied");
    for (const fn of Object.values(s)) expect(fn).not.toHaveBeenCalled();
  });
});

describe("an administrator", () => {
  it("lists accounts", async () => {
    const s = store();
    expect(await listAccounts(s, admin)).toEqual([]);
  });

  it("can disable and re-enable another account but never themselves", async () => {
    const s = store();
    expect(await changeStatus(s, admin, ID, "Disabled")).toBe("changed");
    expect(s.setStatus).toHaveBeenCalledWith(ID, "Disabled");
    expect(await changeStatus(s, admin, admin.userId, "Disabled")).toBe("self");
    expect(await changeStatus(s, admin, "nope", "Disabled")).toBe("invalid");
    expect(await changeStatus(s, admin, ID, "Deleted")).toBe("invalid");
    expect(s.setStatus).toHaveBeenCalledTimes(1);
  });

  it("reports an account the store refuses to change as not found", async () => {
    const s = store();
    vi.mocked(s.setStatus).mockResolvedValue(false);
    expect(await changeStatus(s, admin, ID, "Disabled")).toBe("not_found");
  });

  it("creates a staff account with a hashed, validated password and a normalized email", async () => {
    const s = store();
    expect(
      await createStaffAccount({ store: s, hasher }, admin, form()),
    ).toEqual({ kind: "created" });
    expect(s.createStaff).toHaveBeenCalledWith({
      email: "nhan.vien@example.test",
      displayName: "Nhân viên",
      passwordHash: "hash:mat-khau-1234",
      shelterId: SHELTER,
    });
  });

  it("rejects a weak password, a bad email, a bad shelter id and extra fields", async () => {
    const s = store();
    const deps = { store: s, hasher };
    expect(
      await createStaffAccount(deps, admin, form({ password: "short" })),
    ).toMatchObject({
      kind: "invalid",
      fields: { password: expect.any(String) },
    });
    expect(
      await createStaffAccount(deps, admin, form({ email: "not-an-email" })),
    ).toMatchObject({ kind: "invalid", fields: { email: expect.any(String) } });
    expect(
      await createStaffAccount(deps, admin, form({ shelterId: "x" })),
    ).toMatchObject({
      kind: "invalid",
      fields: { shelterId: expect.any(String) },
    });
    expect(
      await createStaffAccount(deps, admin, [...form(), ["role", "Admin"]]),
    ).toMatchObject({ kind: "invalid" });
    expect(s.createStaff).not.toHaveBeenCalled();
  });

  it("passes a taken email or a missing shelter through", async () => {
    const s = store();
    vi.mocked(s.createStaff).mockResolvedValueOnce("email_taken");
    expect(
      await createStaffAccount({ store: s, hasher }, admin, form()),
    ).toEqual({ kind: "email_taken" });
    vi.mocked(s.createStaff).mockResolvedValueOnce("no_shelter");
    expect(
      await createStaffAccount({ store: s, hasher }, admin, form()),
    ).toEqual({ kind: "no_shelter" });
  });

  it("assigns and revokes a staff membership, rejecting malformed ids", async () => {
    const s = store();
    expect(await assignStaff(s, admin, ID, SHELTER)).toBe("added");
    expect(await revokeStaff(s, admin, ID, SHELTER)).toBe("revoked");
    expect(await assignStaff(s, admin, ID, "x")).toBe("invalid");
    expect(await revokeStaff(s, admin, 5, SHELTER)).toBe("invalid");
    vi.mocked(s.revokeMembership).mockResolvedValue(false);
    expect(await revokeStaff(s, admin, ID, SHELTER)).toBe("not_found");
  });
});
