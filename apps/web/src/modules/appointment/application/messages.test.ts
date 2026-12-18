import { describe, expect, it } from "vitest";
import { SUMMARIES, SUMMARY_MAX } from "./messages";

const when = (d: number) => `${d} thg 2, 2030, 10:00 (GMT+7)`;
const make = (n: number, name = "Bông", max?: number) =>
  SUMMARIES.confirmedAmongAlternatives(
    "Adoption Visit",
    name,
    when(2),
    Array.from({ length: n }, (_, i) => when(i + 3)),
    max,
  );

describe("combined confirmation notice (D9-A)", () => {
  it("lists every discarded time when it fits", () => {
    const text = make(2);
    expect(text).toContain(when(3));
    expect(text).toContain(when(4));
    expect(text.length).toBeLessThanOrEqual(SUMMARY_MAX);
  });

  it("shortens to the chosen time and a count when it does not fit", () => {
    const text = make(19);
    expect(text.length).toBeLessThanOrEqual(SUMMARY_MAX);
    expect(text).toContain(when(2));
    expect(text).toContain("Đã huỷ 19 lịch khác");
    expect(text).toContain("lịch sử hẹn");
    expect(text).not.toContain(when(3));
  });

  it("stays within the limit for the longest names", () => {
    expect(make(19, "Đ".repeat(80)).length).toBeLessThanOrEqual(SUMMARY_MAX);
    expect(make(3, "Đ".repeat(80)).length).toBeLessThanOrEqual(SUMMARY_MAX);
  });

  it("keeps the full text at exactly the limit and shortens one character over", () => {
    const full = make(3);
    expect(make(3, "Bông", full.length)).toBe(full);
    const shorter = make(3, "Bông", full.length - 1);
    expect(shorter).not.toBe(full);
    expect(shorter).toContain("Đã huỷ 3 lịch khác");
  });
});
