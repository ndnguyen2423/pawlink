import { describe, expect, it } from "vitest";
import {
  validateAnswer,
  validateApplicationForm,
  type ApplicationFormInput,
} from "./application-form";

const valid: ApplicationFormInput = {
  contactName: " Lan Nguyễn ",
  contactPhone: "+84 912 345 678",
  contactAddress: "12 Đường Hoa, Quận 7",
  housingType: "Apartment",
  housingNotes: "",
  experience: "Đã nuôi một chú chó 5 năm.",
  carePlan: "Ở nhà cả ngày, có sân chơi.",
  acknowledged: true,
};

describe("validateApplicationForm", () => {
  it("accepts a complete form and trims values", () => {
    const r = validateApplicationForm(valid);
    expect(r.ok && r.value.contactName).toBe("Lan Nguyễn");
    expect(r.ok && r.value.housingNotes).toBeNull();
  });

  it.each([
    "contactName",
    "contactPhone",
    "contactAddress",
    "experience",
    "carePlan",
  ] as const)("flags an empty %s", (key) => {
    const r = validateApplicationForm({ ...valid, [key]: "  " });
    expect(!r.ok && Object.keys(r.fields)).toEqual([key]);
  });

  it("requires a supported housing type", () => {
    const r = validateApplicationForm({ ...valid, housingType: "Castle" });
    expect(!r.ok && Object.keys(r.fields)).toEqual(["housingType"]);
  });

  it("requires the policy acknowledgement", () => {
    const r = validateApplicationForm({ ...valid, acknowledged: false });
    expect(!r.ok && Object.keys(r.fields)).toEqual(["acknowledged"]);
  });

  it.each(["abc", "12345", "1234567890123456", "09-123"])(
    "rejects phone %j",
    (contactPhone) => {
      expect(validateApplicationForm({ ...valid, contactPhone }).ok).toBe(
        false,
      );
    },
  );

  it("enforces length limits", () => {
    expect(
      validateApplicationForm({ ...valid, contactAddress: "abcd" }).ok,
    ).toBe(false);
    expect(
      validateApplicationForm({ ...valid, experience: "x".repeat(1001) }).ok,
    ).toBe(false);
    expect(
      validateApplicationForm({ ...valid, housingNotes: "x".repeat(501) }).ok,
    ).toBe(false);
  });

  it("names every missing group at once", () => {
    const r = validateApplicationForm({
      ...valid,
      contactName: "",
      experience: "",
      acknowledged: false,
    });
    expect(!r.ok && Object.keys(r.fields).sort()).toEqual([
      "acknowledged",
      "contactName",
      "experience",
    ]);
  });
});

describe("validateAnswer", () => {
  it("accepts a non-empty answer and rejects empty or overlong", () => {
    expect(validateAnswer(" ok ")).toEqual({ ok: true, value: "ok" });
    expect(validateAnswer("   ").ok).toBe(false);
    expect(validateAnswer("x".repeat(1001)).ok).toBe(false);
  });
});
