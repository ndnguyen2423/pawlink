import { describe, expect, it } from "vitest";
import { validateIntakeForm, validateText } from "./intake-form";
import {
  INTAKE_STATUSES,
  availableDecisions,
  canReceive,
  canTransition,
  canWithdraw,
  needsReason,
} from "./status";

const SHELTER = "11111111-1111-4111-8111-111111111111";
const owner = {
  kind: "Owner Surrender",
  shelterId: SHELTER,
  animalName: "Bông",
  species: "Cat",
  description: "Mèo tam thể, 2 tuổi.",
  carerName: "Lan",
  surrenderReason: "Chuyển nhà ra nước ngoài.",
};
const found = {
  kind: "Found Animal",
  shelterId: SHELTER,
  species: "Dog",
  foundDate: "2026-12-10",
  foundTime: "08:30",
  foundLocation: "Công viên Gia Định",
  identifyingFeatures: "Lông vàng, vòng cổ đỏ.",
  observedCondition: "Gầy, hơi khập khiễng.",
};

describe("transitions of an intake request", () => {
  const allowed: [string, string][] = [
    ["Submitted", "Under Review"],
    ["Submitted", "Withdrawn"],
    ["Submitted", "Closed"],
    ["Under Review", "Needs Information"],
    ["Under Review", "Accepted for Handover"],
    ["Under Review", "Declined"],
    ["Under Review", "Withdrawn"],
    ["Under Review", "Closed"],
    ["Needs Information", "Under Review"],
    ["Needs Information", "Withdrawn"],
    ["Needs Information", "Closed"],
    ["Accepted for Handover", "Received"],
    ["Accepted for Handover", "Withdrawn"],
    ["Accepted for Handover", "Closed"],
  ];
  it("allows exactly the approved transitions", () => {
    for (const from of INTAKE_STATUSES)
      for (const to of INTAKE_STATUSES) {
        const expected = allowed.some(([f, t]) => f === from && t === to);
        expect(canTransition(from, to), `${from} -> ${to}`).toBe(expected);
      }
  });

  it("never goes from Submitted straight to Received", () => {
    expect(canTransition("Submitted", "Received")).toBe(false);
    expect(canReceive("Submitted")).toBe(false);
    expect(canReceive("Accepted for Handover")).toBe(true);
  });

  it("terminal states have no way out and cannot be withdrawn", () => {
    for (const s of ["Received", "Declined", "Withdrawn", "Closed"] as const) {
      expect(canWithdraw(s)).toBe(false);
      expect(availableDecisions(s)).toEqual([]);
    }
  });

  it("offers Staff only decisions that are valid now", () => {
    expect(availableDecisions("Submitted")).toEqual(["start_review", "close"]);
    expect(availableDecisions("Under Review")).toEqual([
      "ask",
      "accept",
      "decline",
      "close",
    ]);
    // Only the owner's answer returns it to review.
    expect(availableDecisions("Needs Information")).toEqual(["close"]);
    expect(availableDecisions("Accepted for Handover")).toEqual(["close"]);
  });

  it("requires a reason to decline or close only", () => {
    expect(needsReason("decline")).toBe(true);
    expect(needsReason("close")).toBe(true);
    expect(needsReason("accept")).toBe(false);
  });
});

describe("validateIntakeForm", () => {
  it("accepts a valid Owner Surrender and trims text", () => {
    const r = validateIntakeForm({ ...owner, animalName: "  Bông  " });
    expect(r.ok && r.value.animalName).toBe("Bông");
    expect(r.ok && r.value.kind).toBe("Owner Surrender");
  });

  it("accepts a valid Found Animal and names an unnamed animal", () => {
    const r = validateIntakeForm(found);
    expect(r.ok && r.value.animalName).toBe("Thú cưng nhặt được");
  });

  it("names every missing Owner Surrender field", () => {
    const r = validateIntakeForm({
      kind: "Owner Surrender",
      shelterId: SHELTER,
    });
    expect(!r.ok && Object.keys(r.fields).sort()).toEqual(
      [
        "animalName",
        "carerName",
        "description",
        "species",
        "surrenderReason",
      ].sort(),
    );
  });

  it("names every missing Found Animal field", () => {
    const r = validateIntakeForm({ kind: "Found Animal", shelterId: SHELTER });
    expect(!r.ok && Object.keys(r.fields).sort()).toEqual(
      [
        "foundDate",
        "foundLocation",
        "foundTime",
        "identifyingFeatures",
        "observedCondition",
        "species",
      ].sort(),
    );
  });

  it("ignores the other type's fields", () => {
    const r = validateIntakeForm({
      ...found,
      carerName: "Ai đó",
      surrenderReason: "x",
    });
    expect(r.ok).toBe(true);
    expect(r.ok && "carerName" in r.value).toBe(false);
  });

  it("rejects an unknown type, species, shelter id and impossible date", () => {
    expect(validateIntakeForm({ ...owner, kind: "Other" }).ok).toBe(false);
    expect(validateIntakeForm({ ...owner, species: "Dragon" }).ok).toBe(false);
    expect(validateIntakeForm({ ...owner, shelterId: "x" }).ok).toBe(false);
    const bad = validateIntakeForm({ ...found, foundDate: "2026-02-31" });
    expect(!bad.ok && bad.fields.foundDate).toBeTruthy();
    expect(validateIntakeForm({ ...found, foundTime: "25:00" }).ok).toBe(false);
  });

  it("enforces length limits and tolerates non-string input", () => {
    expect(
      validateIntakeForm({ ...owner, animalName: "a".repeat(81) }).ok,
    ).toBe(false);
    expect(
      validateIntakeForm({ ...owner, surrenderReason: "a".repeat(1001) }).ok,
    ).toBe(false);
    expect(validateIntakeForm({ ...owner, carerName: 42 }).ok).toBe(false);
  });
});

describe("validateText", () => {
  it("accepts text within the limit and rejects empty or oversized", () => {
    expect(validateText(" hi ", 10, "câu trả lời")).toEqual({
      ok: true,
      value: "hi",
    });
    expect(validateText("  ", 10, "câu trả lời").ok).toBe(false);
    expect(validateText("a".repeat(11), 10, "câu trả lời").ok).toBe(false);
    expect(validateText(undefined, 10, "câu trả lời").ok).toBe(false);
  });
});
