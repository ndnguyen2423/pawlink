import { it, expect } from "vitest";
import { readFile } from "node:fs/promises";
import { createTestDatabase } from "../../../test-support/test-database";
import { ownProfile, updateProfile } from "../application/profile";
import { profileStore } from "./pg-profile";
import { createIdentityService } from "./index";
it("UC24 persists a name across sessions while preserving the other account and submitted snapshot", async () => {
  const db = await createTestDatabase("pa5_minh_profile");
  try {
    const service = createIdentityService(db.pool),
      store = profileStore(db.pool);
    const secret = "only-for-fixtures";
    await db.admin.query(
      await readFile(
        new URL("../../../../db/seed/seed.sql", import.meta.url),
        "utf8",
      ),
    );
    async function login(name: string) {
      const result = await service.signIn(name + "@example.test", secret);
      if (result.kind !== "ok") throw Error("sign-in");
      const actor = await service.resolveActor(result.token);
      if (!actor) throw Error("session");
      return { actor, token: result.token };
    }
    for (const name of ["first", "second"])
      await service.register({
        displayName: name,
        email: name + "@example.test",
        password: secret,
      });
    const { actor, token } = await login("first");
    const second = (await login("second")).actor;
    await db.admin.query(
      `INSERT INTO adoption_applications(user_id,pet_id,shelter_id,status,contact_name,contact_phone,contact_address,housing_type,experience,care_plan,policy_version_id,policy_snapshot,acknowledged_at)
 SELECT $1,p.id,p.shelter_id,'Submitted','first','0123456789','123 Test','House','Dogs','Walks',s.id,s.content,now()
 FROM pets p JOIN shelter_policy_versions s ON s.shelter_id=p.shelter_id WHERE p.name='Patches'`,
      [actor.userId],
    );
    const snapshot = async () =>
      (await db.admin.query("SELECT * FROM adoption_applications")).rows;
    const before = await snapshot();
    expect(before).toHaveLength(1);
    const name: [string, string] = ["displayName", " Minh "];
    for (const key of [
      "id",
      "userId",
      "role",
      "status",
      "email",
      "password",
      "displayName",
    ]) {
      expect(
        await updateProfile(store, actor, [name, [key, second.userId]]),
      ).toBe("invalid");
    }
    for (const bad of [" ", "x".repeat(101), "abc\u0000", 42]) {
      expect(await updateProfile(store, actor, [["displayName", bad]])).toBe(
        "invalid",
      );
    }
    for (const denied of [null, { ...actor, role: "Staff" as const }]) {
      expect(await ownProfile(store, denied)).toBeNull();
      expect(await updateProfile(store, denied, [name])).toBe("denied");
    }
    expect((await ownProfile(store, actor))?.displayName).toBe("first");
    expect(await updateProfile(store, actor, [name])).toBe("saved");
    await service.signOut(token);
    expect(await service.resolveActor(token)).toBeNull();
    expect((await login("first")).actor.displayName).toBe("Minh");
    expect((await ownProfile(store, second))?.displayName).toBe("second");
    expect(await snapshot()).toEqual(before);
  } finally {
    await db.close();
  }
}, 30000);
