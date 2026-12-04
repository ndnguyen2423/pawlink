import { describe, expect, it } from "vitest";
import { MAX_POOL_PAGE, parsePoolQuery } from "./pool-query";

describe("parsePoolQuery", () => {
  it("defaults to the oldest submission first, page 1, no filter", () => {
    expect(parsePoolQuery({})).toEqual({
      ok: true,
      query: {
        statuses: [],
        from: null,
        to: null,
        sort: "submitted",
        descending: false,
        page: 1,
      },
    });
  });

  it("accepts repeated statuses, drops duplicates, and keeps order options", () => {
    const r = parsePoolQuery({
      status: ["Submitted", "Under Review", "Submitted"],
      sort: "updated",
      order: "desc",
      page: "3",
    });
    expect(r.ok && r.query).toMatchObject({
      statuses: ["Submitted", "Under Review"],
      sort: "updated",
      descending: true,
      page: 3,
    });
  });

  it.each([
    { status: "Pending" },
    { sort: "score" },
    { order: "random" },
    { from: "yesterday" },
    { to: "2026-13-40" },
  ])("rejects %j", (raw) => {
    expect(parsePoolQuery(raw).ok).toBe(false);
  });

  it.each(["0", "-1", "1.5", "abc", String(MAX_POOL_PAGE + 1)])(
    "rejects page %s",
    (page) => {
      expect(parsePoolQuery({ page }).ok).toBe(false);
    },
  );

  it("rejects an end date before the start date", () => {
    const r = parsePoolQuery({ from: "2026-12-10", to: "2026-12-01" });
    expect(!r.ok && Object.keys(r.fields)).toEqual(["to"]);
  });

  it("has no way to rank applicants: only status, period, and time sorts exist", () => {
    expect(parsePoolQuery({ sort: "completeness" }).ok).toBe(false);
    expect(parsePoolQuery({ sort: "ai" }).ok).toBe(false);
  });
});
