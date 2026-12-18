import { expect, it } from "vitest";
import { createTestDatabase } from "../../../test-support/test-database";
import { changePassword } from "../application/change-password";
import { passwordStore } from "./pg-profile";
import { createIdentityService } from "./index";
import { scryptHasher, sessionTokens } from "./identity-adapters";

it("changing the password ends the other sessions, keeps this one and the old password stops working", async () => {
  const db = await createTestDatabase("pa5_password_change");
  try {
    const service = createIdentityService(db.pool, {
      failureDelay: async () => {},
    });
    const email = "doi-mat-khau@example.test";
    const oldPassword = "mat-khau-cu-123";
    const newPassword = "mat-khau-moi-456";
    await service.register({
      displayName: "Phương",
      email,
      password: oldPassword,
    });
    const signIn = async (password: string) => service.signIn(email, password);
    const first = await signIn(oldPassword);
    const second = await signIn(oldPassword);
    if (first.kind !== "ok" || second.kind !== "ok") throw Error("sign-in");
    const store = passwordStore(db.pool);
    const deps = {
      store,
      hasher: scryptHasher,
      failureDelay: async () => {},
    };
    const fields = (c: string, n: string): [string, unknown][] => [
      ["currentPassword", c],
      ["newPassword", n],
      ["confirmPassword", n],
    ];

    expect(
      await changePassword(
        deps,
        first.actor,
        fields("sai-mat-khau", newPassword),
        sessionTokens.hashOf(first.token),
      ),
    ).toBe("wrong_password");
    expect((await signIn(oldPassword)).kind).toBe("ok");

    expect(
      await changePassword(
        deps,
        first.actor,
        fields(oldPassword, newPassword),
        sessionTokens.hashOf(first.token),
      ),
    ).toBe("changed");

    expect((await signIn(oldPassword)).kind).toBe("invalid_credentials");
    expect((await signIn(newPassword)).kind).toBe("ok");
    expect(await service.resolveActor(first.token)).not.toBeNull();
    expect(await service.resolveActor(second.token)).toBeNull();
  } finally {
    await db.close();
  }
});
