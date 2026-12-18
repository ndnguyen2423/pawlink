import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createTestDatabase,
  type TestDatabase,
} from "../../../test-support/test-database";
import { createTransactionRunner } from "../../../shared/db/transaction";
import type { Actor } from "../domain/actor";
import type { NotificationEvent } from "../application/contracts";
import { notificationHref } from "../application/notifications";
import { createIdentityService } from "./index";
import { PgNotificationPublisher } from "./pg-notifications";

const S1 = "11111111-1111-4111-8111-111111111111";
const S2 = "22222222-2222-4222-8222-222222222222";
const U1 = "a0000000-0000-4000-8000-000000000001";
const U2 = "a0000000-0000-4000-8000-000000000002";
const STAFF1 = "b0000000-0000-4000-8000-000000000001";
const STAFF2 = "b0000000-0000-4000-8000-000000000003";
const APP = "c0000000-0000-4000-8000-000000000001";

let db: TestDatabase;
const publisher = new PgNotificationPublisher();
const actor = (
  userId: string,
  role: "User" | "Staff",
  shelterIds: string[] = [],
): Actor => ({
  userId,
  role,
  displayName: userId,
  shelterIds,
});

const event = (
  over: Partial<NotificationEvent> &
    Pick<NotificationEvent, "dedupeKey" | "recipient">,
): NotificationEvent => ({
  type: "application_submitted",
  summary: "Hồ sơ của bạn đã được gửi.",
  targetType: "adoption_application",
  targetId: APP,
  ...over,
});

beforeAll(async () => {
  db = await createTestDatabase("pawlink_notification_test");
  await db.admin.query(
    "INSERT INTO shelters (id, name) VALUES ($1,'S1'),($2,'S2')",
    [S1, S2],
  );
  for (const [id, email, role] of [
    [U1, "u1@x.test", "User"],
    [U2, "u2@x.test", "User"],
    [STAFF1, "s1@x.test", "Staff"],
    [STAFF2, "s2@x.test", "Staff"],
  ]) {
    await db.admin.query(
      "INSERT INTO users (id, email, display_name, password_hash, role) VALUES ($1,$2,'n','h',$3)",
      [id, email, role],
    );
  }
  await db.admin.query(
    "INSERT INTO staff_memberships (user_id, shelter_id) VALUES ($1,$2),($3,$4)",
    [STAFF1, S1, STAFF2, S2],
  );
});

afterAll(async () => {
  await db?.close();
});

const count = async () =>
  (await db.admin.query("SELECT count(*)::int AS n FROM notifications")).rows[0]
    .n as number;

describe("publishing", () => {
  it("is committed together with the business change", async () => {
    const run = createTransactionRunner(db.pool);
    await run((tx) =>
      publisher.publish(tx, [
        event({ dedupeKey: "e1", recipient: { kind: "user", userId: U1 } }),
      ]),
    );
    expect(await count()).toBe(1);
  });

  it("leaves nothing behind when the operation fails after publishing", async () => {
    const before = await count();
    const run = createTransactionRunner(db.pool);
    await expect(
      run(async (tx) => {
        await publisher.publish(tx, [
          event({ dedupeKey: "e2", recipient: { kind: "user", userId: U1 } }),
        ]);
        throw new Error("later step failed");
      }),
    ).rejects.toThrow();
    expect(await count()).toBe(before);
  });

  it("creates one notification per event and recipient, even when repeated or concurrent", async () => {
    const run = createTransactionRunner(db.pool);
    const before = await count();
    const same = event({
      dedupeKey: "e3",
      recipient: { kind: "user", userId: U2 },
    });
    await Promise.all(
      [1, 2, 3].map(() => run((tx) => publisher.publish(tx, [same]))),
    );
    await run((tx) => publisher.publish(tx, [same]));
    expect(await count()).toBe(before + 1);
  });

  it("allows the same event for different recipients", async () => {
    const run = createTransactionRunner(db.pool);
    const before = await count();
    await run((tx) =>
      publisher.publish(tx, [
        event({ dedupeKey: "e4", recipient: { kind: "user", userId: U1 } }),
        event({
          dedupeKey: "e4",
          recipient: { kind: "shelter", shelterId: S1 },
        }),
      ]),
    );
    expect(await count()).toBe(before + 2);
  });

  it("rejects a notification with no recipient or two recipients at the database", async () => {
    await expect(
      db.admin.query(
        "INSERT INTO notifications (type, summary, target_type, target_id, dedupe_key) VALUES ('t','s','adoption_application',$1,'bad1')",
        [APP],
      ),
    ).rejects.toThrow();
    await expect(
      db.admin.query(
        "INSERT INTO notifications (recipient_user_id, recipient_shelter_id, type, summary, target_type, target_id, dedupe_key) VALUES ($1,$2,'t','s','adoption_application',$3,'bad2')",
        [U1, S1, APP],
      ),
    ).rejects.toThrow();
  });
});

describe("notification center (UC27)", () => {
  const service = () => createIdentityService(db.pool);

  it("shows a User only their own notifications, newest first", async () => {
    const mine = await service().listNotifications(actor(U1, "User"));
    expect(mine.every((n) => n.recipientKind === "user")).toBe(true);
    expect(mine.length).toBeGreaterThan(0);
    const times = mine.map((n) => n.createdAt.getTime());
    expect(times).toEqual([...times].sort((a, b) => b - a));
    const others = await service().listNotifications(actor(U2, "User"));
    const mineIds = new Set(mine.map((n) => n.id));
    expect(others.some((n) => mineIds.has(n.id))).toBe(false);
  });

  it("shows Staff only the notifications of their shelters", async () => {
    const s1 = await service().listNotifications(actor(STAFF1, "Staff", [S1]));
    const s2 = await service().listNotifications(actor(STAFF2, "Staff", [S2]));
    expect(s1.length).toBeGreaterThan(0);
    expect(s1.every((n) => n.recipientKind === "shelter")).toBe(true);
    expect(s2).toEqual([]);
  });

  it("shows nothing to Staff whose membership was revoked", async () => {
    const revoked = await service().listNotifications(
      actor(STAFF1, "Staff", []),
    );
    expect(revoked).toEqual([]);
  });

  it("returns an empty list for someone with no notifications", async () => {
    const lonely = "a0000000-0000-4000-8000-0000000000ff";
    expect(await service().listNotifications(actor(lonely, "User"))).toEqual(
      [],
    );
  });

  it("does not change any record when listing", async () => {
    const before = await count();
    await service().listNotifications(actor(U1, "User"));
    expect(await count()).toBe(before);
  });
});

describe("links", () => {
  it("point to the recipient's own page, where authorization is applied again", () => {
    const base = {
      id: "n",
      type: "t",
      summary: "s",
      targetId: APP,
      createdAt: new Date(),
    };
    expect(
      notificationHref({
        ...base,
        targetType: "adoption_application",
        recipientKind: "user",
      }),
    ).toBe(`/me/requests/${APP}`);
    expect(
      notificationHref({
        ...base,
        targetType: "adoption_application",
        recipientKind: "shelter",
      }),
    ).toBe(`/staff/applications/${APP}`);
    expect(
      notificationHref({
        ...base,
        targetType: "intake_request",
        recipientKind: "user",
      }),
    ).toBe(`/me/intake/${APP}`);
  });
});
