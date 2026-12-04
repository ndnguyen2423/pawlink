import { describe, expect, it } from "vitest";
import { staffDecisions } from "./decisions";
import { APPLICATION_STATUSES, isTerminal } from "./status";
import { canTransition } from "./transitions";

describe("staffDecisions", () => {
  it("offers nothing on terminal statuses", () => {
    for (const s of APPLICATION_STATUSES.filter(isTerminal))
      expect(staffDecisions(s, true)).toEqual([]);
  });

  it("offers Approve for Visit only from Under Review and only while the pet is open", () => {
    expect(staffDecisions("Under Review", true)).toContain("approve_for_visit");
    expect(staffDecisions("Under Review", false)).not.toContain(
      "approve_for_visit",
    );
    for (const s of APPLICATION_STATUSES.filter((x) => x !== "Under Review")) {
      expect(staffDecisions(s, true)).not.toContain("approve_for_visit");
    }
  });

  it("never offers a decision the transition table forbids", () => {
    for (const s of APPLICATION_STATUSES) {
      for (const d of staffDecisions(s, true)) {
        if (d === "reject") expect(canTransition(s, "Rejected")).toBe(true);
        if (d === "close") expect(canTransition(s, "Closed")).toBe(true);
        if (d === "start_review")
          expect(canTransition(s, "Under Review")).toBe(true);
        if (d === "request_information")
          expect(canTransition(s, "Needs Information")).toBe(true);
        if (d === "approve_for_visit")
          expect(canTransition(s, "Approved for Visit")).toBe(true);
      }
    }
  });
});
