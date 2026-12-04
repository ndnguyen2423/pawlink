import { describe, expect, it } from "vitest";
import {
  adoptionIneligibility,
  allowedActions,
  allowedNextStatuses,
  APPOINTMENT_STATUSES,
  intakeIneligibility,
} from "./appointment";
import { checkProposal } from "./proposal";
import { formatInZone, toZonedFields, zonedToInstant } from "./time";

describe("allowedActions", () => {
  it("lets only the recipient answer a proposal; the proposer can only cancel", () => {
    expect(allowedActions("Pending Confirmation", "User", "Staff")).toEqual([
      "confirm",
      "decline",
      "counter",
      "cancel",
    ]);
    expect(allowedActions("Pending Confirmation", "Staff", "Staff")).toEqual([
      "cancel",
    ]);
  });
  it("lets only Staff record the outcome or a no-show of a Confirmed appointment", () => {
    expect(allowedActions("Confirmed", "User", "Staff")).toEqual([
      "reschedule",
      "cancel",
    ]);
    expect(allowedActions("Confirmed", "Staff", "User")).toContain("no_show");
    expect(allowedActions("Confirmed", "Staff", "User")).toContain(
      "record_outcome",
    );
  });
  it("has no action out of a final status, for anyone", () => {
    for (const s of ["Declined", "Cancelled", "Completed", "No-show"] as const)
      for (const a of ["User", "Staff"] as const)
        expect(allowedActions(s, a, "Staff")).toEqual([]);
  });
  it("matches the specified status table exactly", () => {
    const table: Record<string, string[]> = {};
    for (const s of APPOINTMENT_STATUSES) {
      table[s] = [
        ...new Set([
          ...allowedNextStatuses(s, "User", "Staff"),
          ...allowedNextStatuses(s, "Staff", "User"),
        ]),
      ].sort();
    }
    expect(table).toEqual({
      "Pending Confirmation": ["Cancelled", "Confirmed", "Declined"],
      Confirmed: ["Cancelled", "Completed", "No-show"],
      Declined: [],
      Cancelled: [],
      Completed: [],
      "No-show": [],
    });
  });
});

describe("eligibility", () => {
  const f = (o: object) => ({
    status: "Approved for Visit",
    hasSuitableDecision: false,
    furtherReviewUnresolved: false,
    ...o,
  });
  it("allows a visit only for Approved for Visit", () => {
    expect(adoptionIneligibility("Adoption Visit", f({}))).toBeNull();
    expect(
      adoptionIneligibility("Adoption Visit", f({ status: "Under Review" })),
    ).toBe("request_not_active");
  });
  it("allows a handover only after a Suitable decision and no open review", () => {
    expect(
      adoptionIneligibility(
        "Adoption Handover",
        f({ status: "Approved for Handover", hasSuitableDecision: true }),
      ),
    ).toBeNull();
    expect(adoptionIneligibility("Adoption Handover", f({}))).toBe(
      "needs_suitable_decision",
    );
    expect(
      adoptionIneligibility(
        "Adoption Handover",
        f({ furtherReviewUnresolved: true }),
      ),
    ).toBe("further_review_unresolved");
    expect(
      adoptionIneligibility("Adoption Handover", f({ status: "Rejected" })),
    ).toBe("request_not_active");
  });
  it("allows an intake handover only for Accepted for Handover", () => {
    expect(intakeIneligibility("Accepted for Handover")).toBeNull();
    for (const s of [
      "Submitted",
      "Received",
      "Withdrawn",
      "Declined",
      "Closed",
    ])
      expect(intakeIneligibility(s)).toBe("request_not_active");
  });
});

describe("time", () => {
  it("converts a Ho Chi Minh wall time (no daylight saving)", () => {
    expect(
      zonedToInstant("2030-06-01", "09:30", "Asia/Ho_Chi_Minh")?.toISOString(),
    ).toBe("2030-06-01T02:30:00.000Z");
  });
  it("handles a zone with daylight saving in summer and winter", () => {
    expect(
      zonedToInstant("2030-07-01", "12:00", "America/New_York")?.toISOString(),
    ).toBe("2030-07-01T16:00:00.000Z");
    expect(
      zonedToInstant("2030-01-15", "12:00", "America/New_York")?.toISOString(),
    ).toBe("2030-01-15T17:00:00.000Z");
  });
  it("rejects a time inside the skipped hour and takes the first of a repeated hour", () => {
    expect(
      zonedToInstant("2030-03-10", "02:30", "America/New_York"),
    ).toBeNull();
    expect(
      zonedToInstant("2030-11-03", "01:30", "America/New_York")?.toISOString(),
    ).toBe("2030-11-03T05:30:00.000Z");
  });
  it("rejects malformed and impossible input and unknown zones", () => {
    for (const [d, t] of [
      ["2030-02-31", "10:00"],
      ["30-02-01", "10:00"],
      ["2030-02-01", "25:00"],
      ["", ""],
    ] as const)
      expect(zonedToInstant(d, t, "Asia/Ho_Chi_Minh")).toBeNull();
    expect(zonedToInstant("2030-02-01", "10:00", "Mars/Base")).toBeNull();
  });
  it("shows the same instant with the zone named, and round-trips to form fields", () => {
    const at = new Date("2030-06-01T02:30:00.000Z");
    expect(formatInZone(at, "Asia/Ho_Chi_Minh")).toContain("GMT+7");
    expect(toZonedFields(at, "Asia/Ho_Chi_Minh")).toEqual({
      date: "2030-06-01",
      time: "09:30",
    });
  });
});

describe("checkProposal", () => {
  const ctx = {
    zone: "Asia/Ho_Chi_Minh",
    now: new Date("2030-01-01T00:00:00Z"),
    shelterLocation: "Trạm cứu hộ Nắng Mai",
  };
  const ok = {
    type: "Adoption Visit",
    date: "2030-01-02",
    time: "10:00",
    location: "Cổng chính",
  };
  it("accepts a future slot", () => {
    expect(checkProposal(ok, ctx)).toMatchObject({
      ok: true,
      location: "Cổng chính",
    });
  });
  it("names each invalid field", () => {
    const r = checkProposal(
      { type: "Tea", date: "2029-01-01", time: "10:00", location: "" },
      ctx,
    );
    expect(r).toMatchObject({ ok: false });
    if (!r.ok)
      expect(Object.keys(r.fields).sort()).toEqual([
        "location",
        "time",
        "type",
      ]);
  });
  it("rejects the present moment and a location over 200 characters", () => {
    expect(
      checkProposal({ ...ok, date: "2030-01-01", time: "07:00" }, ctx).ok,
    ).toBe(false);
    const r = checkProposal({ ...ok, location: "x".repeat(201) }, ctx);
    expect(r.ok).toBe(false);
    expect(checkProposal({ ...ok, location: "x".repeat(200) }, ctx).ok).toBe(
      true,
    );
  });
  it("forces the shelter as the location of an intake handover", () => {
    const r = checkProposal(
      { ...ok, type: "Intake Handover", location: "Quán cà phê" },
      ctx,
    );
    expect(r).toMatchObject({ ok: true, location: ctx.shelterLocation });
  });
});
