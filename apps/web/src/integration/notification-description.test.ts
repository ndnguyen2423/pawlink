import { describe, expect, it } from "vitest";
import {
  DESCRIBED_TYPES,
  describeNotification,
} from "../modules/identity/application/notification-description";

// PAW-63, PAW-94. Which types the real flows store is checked in
// notification-flows.integration.test.tsx; this file checks the table itself.
describe("notification descriptions", () => {
  it("describes appointment events for both the User and the shelter", () => {
    const appointmentTypes = DESCRIBED_TYPES.filter((t) =>
      t.startsWith("appointment_"),
    );
    expect(appointmentTypes.length).toBeGreaterThanOrEqual(6);
    for (const t of appointmentTypes) {
      expect(describeNotification(t, "user"), t).not.toBeNull();
      expect(describeNotification(t, "shelter"), t).not.toBeNull();
    }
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

  it("reads differently for each side of the question and answer", () => {
    for (const [asked, answered] of [
      ["intake_information_requested", "intake_information_provided"],
      ["information_requested", "information_provided"],
    ] as const) {
      expect(describeNotification(asked, "user")).toMatchObject({
        actor: "you",
      });
      expect(describeNotification(asked, "shelter")).toBeNull();
      expect(describeNotification(answered, "shelter")).toMatchObject({
        actor: "you",
      });
      expect(describeNotification(answered, "user")).toBeNull();
    }
  });

  it("tells the applicant a rejection needs no action and points to the reason", () => {
    expect(describeNotification("application_rejected", "user")).toMatchObject({
      actor: "none",
      next: expect.stringContaining("lý do"),
    });
    expect(describeNotification("application_rejected", "shelter")).toBeNull();
  });

  it("returns null for an unknown type", () => {
    expect(describeNotification("something_new", "user")).toBeNull();
    expect(describeNotification("", "shelter")).toBeNull();
  });
});
