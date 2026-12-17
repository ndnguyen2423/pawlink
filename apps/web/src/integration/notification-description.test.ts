import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DESCRIBED_TYPES,
  describeNotification,
} from "../modules/identity/application/notification-description";

const MODULES = path.resolve(__dirname, "../modules");

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sources(full);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [full] : [];
  });
}

/** Every notification type string the application code produces. */
function producedTypes(): string[] {
  const found = new Set<string>();
  for (const file of sources(MODULES)) {
    if (!file.includes(`${path.sep}application${path.sep}`)) continue;
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(
      /"((?:application|appointment|intake)_[a-z_]+)"/g,
    )) {
      const type = m[1]!;
      // Notification targets, not event types.
      if (type === "intake_request" || type === "adoption_application")
        continue;
      found.add(type);
    }
  }
  return [...found].sort();
}

describe("notification descriptions (PAW-63)", () => {
  const produced = producedTypes();

  it("finds the producers it is meant to guard", () => {
    expect(produced.length).toBeGreaterThanOrEqual(24);
    expect(produced).toContain("appointment_confirmed");
    expect(produced).toContain("intake_information_requested");
    expect(produced).toContain("application_completed");
  });

  it("describes every produced type for at least one reader", () => {
    const missing = produced.filter(
      (t) =>
        !describeNotification(t, "user") && !describeNotification(t, "shelter"),
    );
    expect(missing).toEqual([]);
  });

  it("describes appointment events for both the User and the shelter", () => {
    for (const t of produced.filter((x) => x.startsWith("appointment_"))) {
      expect(describeNotification(t, "user"), t).not.toBeNull();
      expect(describeNotification(t, "shelter"), t).not.toBeNull();
    }
  });

  it("has no description for a type nothing produces", () => {
    expect(DESCRIBED_TYPES.filter((t) => !produced.includes(t))).toEqual([]);
  });

  it("gives every description a status, an actor and a next step", () => {
    for (const t of DESCRIBED_TYPES)
      for (const kind of ["user", "shelter"] as const) {
        const desc = describeNotification(t, kind);
        if (!desc) continue;
        expect(desc.status.length, `${t}/${kind}`).toBeGreaterThan(0);
        expect(["you", "other", "none"]).toContain(desc.actor);
        expect(desc.next.length, `${t}/${kind}`).toBeGreaterThan(0);
      }
  });

  it("reads differently for each side of the intake question", () => {
    expect(
      describeNotification("intake_information_requested", "user"),
    ).toMatchObject({
      actor: "you",
    });
    expect(
      describeNotification("intake_information_provided", "shelter"),
    ).toMatchObject({
      actor: "you",
    });
    expect(
      describeNotification("intake_information_provided", "user"),
    ).toBeNull();
  });

  it("returns null for an unknown type", () => {
    expect(describeNotification("something_new", "user")).toBeNull();
    expect(describeNotification("", "shelter")).toBeNull();
  });
});
