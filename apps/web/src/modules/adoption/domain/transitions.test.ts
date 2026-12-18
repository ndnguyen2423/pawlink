import { describe, expect, it } from "vitest";
import {
  APPLICATION_STATUSES,
  TERMINAL_STATUSES,
  isHolder,
  isTerminal,
} from "./status";
import { canTransition, nextStatuses } from "./transitions";

describe("adoption transition table", () => {
  it("terminal statuses have no transitions at all", () => {
    for (const from of TERMINAL_STATUSES) {
      expect(nextStatuses(from)).toEqual([]);
      for (const to of APPLICATION_STATUSES)
        expect(canTransition(from, to)).toBe(false);
    }
  });

  it("lists the specified transitions for each active status", () => {
    expect([...nextStatuses("Submitted")].sort()).toEqual([
      "Closed",
      "Under Review",
      "Waitlisted",
      "Withdrawn",
    ]);
    expect([...nextStatuses("Under Review")].sort()).toEqual(
      [
        "Approved for Visit",
        "Closed",
        "Needs Information",
        "Rejected",
        "Waitlisted",
        "Withdrawn",
      ].sort(),
    );
    expect([...nextStatuses("Needs Information")].sort()).toEqual([
      "Closed",
      "Under Review",
      "Waitlisted",
      "Withdrawn",
    ]);
    expect([...nextStatuses("Waitlisted")].sort()).toEqual([
      "Closed",
      "Under Review",
      "Withdrawn",
    ]);
    expect([...nextStatuses("Approved for Visit")].sort()).toEqual([
      "Approved for Handover",
      "Closed",
      "Rejected",
      "Withdrawn",
    ]);
    expect([...nextStatuses("Approved for Handover")].sort()).toEqual([
      "Closed",
      "Completed",
      "Withdrawn",
    ]);
  });

  it("every non-terminal status can be withdrawn (BR05)", () => {
    for (const from of APPLICATION_STATUSES) {
      expect(canTransition(from, "Withdrawn")).toBe(!isTerminal(from));
    }
  });

  it("refuses the transitions the specification forbids", () => {
    expect(canTransition("Submitted", "Approved for Visit")).toBe(false);
    expect(canTransition("Submitted", "Rejected")).toBe(false);
    expect(canTransition("Waitlisted", "Approved for Visit")).toBe(false);
    expect(canTransition("Approved for Visit", "Completed")).toBe(false);
    expect(canTransition("Approved for Handover", "Rejected")).toBe(false);
    expect(canTransition("Needs Information", "Approved for Visit")).toBe(
      false,
    );
  });

  it("no status transitions to itself", () => {
    for (const s of APPLICATION_STATUSES)
      expect(canTransition(s, s)).toBe(false);
  });

  it("only the two approved statuses are holders", () => {
    expect(APPLICATION_STATUSES.filter(isHolder)).toEqual([
      "Approved for Visit",
      "Approved for Handover",
    ]);
  });
});
