import { expect, it, vi } from "vitest";
import {
  createShelter,
  listShelters,
  renameShelter,
  type AdminShelterStore,
} from "./admin-shelters";
import type { Actor } from "../../identity/application/contracts";

const ID = "11111111-1111-4111-8111-111111111111";
const base: Actor = {
  userId: "c0000000-0000-4000-8000-000000000001",
  role: "Admin",
  displayName: "Admin",
  shelterIds: [],
};
const store = (): AdminShelterStore => ({
  list: vi.fn(async () => []),
  create: vi.fn(async () => ID),
  rename: vi.fn(async () => true),
});

it("only an administrator manages shelters, even a Staff member of that shelter", async () => {
  const staff: Actor = { ...base, role: "Staff", shelterIds: [ID] };
  for (const actor of [null, { ...base, role: "User" as const }, staff]) {
    const s = store();
    expect(await listShelters(s, actor)).toBeNull();
    expect(await createShelter(s, actor, "Trạm mới")).toBe("denied");
    expect(await renameShelter(s, actor, ID, "Tên mới")).toBe("denied");
    for (const fn of Object.values(s)) expect(fn).not.toHaveBeenCalled();
  }
});

it("creates and renames with a trimmed, bounded name", async () => {
  const s = store();
  expect(await createShelter(s, base, "  Trạm   Mới ")).toBe("created");
  expect(s.create).toHaveBeenCalledWith("Trạm Mới");
  expect(await createShelter(s, base, "   ")).toBe("invalid");
  expect(await createShelter(s, base, "x".repeat(121))).toBe("invalid");
  expect(await renameShelter(s, base, ID, "Tên mới")).toBe("renamed");
  expect(await renameShelter(s, base, "bad", "Tên mới")).toBe("invalid");
  vi.mocked(s.rename).mockResolvedValue(false);
  expect(await renameShelter(s, base, ID, "Tên mới")).toBe("not_found");
});
