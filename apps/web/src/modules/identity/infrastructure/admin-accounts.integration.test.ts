import { expect, it } from "vitest";
import { createTestDatabase } from "../../../test-support/test-database";
import { adminAccountStore } from "./pg-admin-accounts";
import { createIdentityService } from "./index";

it("administers accounts: lists, disables with sessions ended, creates staff, assigns and revokes", async () => {
  const db = await createTestDatabase("pa5_admin_accounts");
  try {
    const store = adminAccountStore(db.pool);
    const shelter = "11111111-1111-4111-8111-111111111111";
    const other = "22222222-2222-4222-8222-222222222222";
    await db.pool.query(
      "INSERT INTO shelters (id, name) VALUES ($1,'Nắng Mai'),($2,'Hẻm Liễu')",
      [shelter, other],
    );
    await db.pool.query(
      `INSERT INTO users (id, email, display_name, password_hash, role)
       VALUES ('c0000000-0000-4000-8000-000000000001','admin@example.test','Admin','x','Admin')`,
    );
    const service = createIdentityService(db.pool, {
      failureDelay: async () => {},
    });
    await service.register({
      displayName: "Người dùng",
      email: "nguoi-dung@example.test",
      password: "mat-khau-1234",
    });
    const session = await service.signIn(
      "nguoi-dung@example.test",
      "mat-khau-1234",
    );
    if (session.kind !== "ok") throw Error("sign-in");

    const user = (await store.list()).find(
      (u) => u.email === "nguoi-dung@example.test",
    )!;
    expect((await store.list())[0]!.role).toBe("Admin");

    expect(await store.setStatus(user.id, "Disabled")).toBe(true);
    expect(await service.resolveActor(session.token)).toBeNull();
    expect(
      (
        await db.pool.query("SELECT 1 FROM sessions WHERE user_id=$1", [
          user.id,
        ])
      ).rowCount,
    ).toBe(0);
    expect(
      await service.signIn("nguoi-dung@example.test", "mat-khau-1234"),
    ).toEqual({ kind: "invalid_credentials" });
    expect(await store.setStatus(user.id, "Active")).toBe(true);
    // An administrator account is never changed through this port.
    expect(
      await store.setStatus("c0000000-0000-4000-8000-000000000001", "Disabled"),
    ).toBe(false);

    expect(
      await store.createStaff({
        email: "nhan-vien@example.test",
        displayName: "Nhân viên",
        passwordHash: "hash",
        shelterId: other,
      }),
    ).toBe("created");
    expect(
      await store.createStaff({
        email: "NHAN-VIEN@example.test",
        displayName: "Trùng",
        passwordHash: "hash",
        shelterId: other,
      }),
    ).toBe("email_taken");
    expect(
      await store.createStaff({
        email: "mat-tram@example.test",
        displayName: "Mất trạm",
        passwordHash: "hash",
        shelterId: "33333333-3333-4333-8333-333333333333",
      }),
    ).toBe("no_shelter");
    // The failed attempts left nothing behind.
    expect(
      (await store.list()).filter((u) => u.email.startsWith("mat-tram")).length,
    ).toBe(0);

    const staff = (await store.list()).find(
      (u) => u.email === "nhan-vien@example.test",
    )!;
    expect(staff).toMatchObject({ role: "Staff", shelterIds: [other] });
    expect(await store.addMembership(staff.id, shelter)).toBe("added");
    expect(await store.addMembership(staff.id, shelter)).toBe("exists");
    expect(await store.addMembership(user.id, shelter)).toBe("not_staff");
    expect(
      await store.addMembership(
        staff.id,
        "33333333-3333-4333-8333-333333333333",
      ),
    ).toBe("no_shelter");
    expect(await store.revokeMembership(staff.id, other)).toBe(true);
    expect(await store.revokeMembership(staff.id, other)).toBe(false);
    expect(
      (await store.list()).find((u) => u.id === staff.id)!.shelterIds,
    ).toEqual([shelter]);
  } finally {
    await db.close();
  }
});
