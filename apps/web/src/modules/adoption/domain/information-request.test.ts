import { describe, expect, it } from "vitest";
import { currentQuestion, isSuperseded } from "./information-request";

// Questions are listed in asking order, oldest first, as the read model returns them.
const q = (id: string, answered = false) => ({
  id,
  answeredAt: answered ? new Date(Date.UTC(2030, 0, 2)) : null,
});

describe("current question", () => {
  it("is null when nothing was asked or the newest is answered", () => {
    expect(currentQuestion([])).toBeNull();
    expect(currentQuestion([q("a", true)])).toBeNull();
    expect(currentQuestion([q("a"), q("b", true)])).toBeNull();
  });

  it("is the newest question when it is unanswered", () => {
    expect(currentQuestion([q("a", true), q("b")])?.id).toBe("b");
    expect(currentQuestion([q("a"), q("b")])?.id).toBe("b");
  });
});

describe("superseded question", () => {
  it("marks an older unanswered question as superseded", () => {
    const list = [q("a"), q("b")];
    expect(isSuperseded(list, list[0]!)).toBe(true);
    expect(isSuperseded(list, list[1]!)).toBe(false);
  });

  it("keeps an older unanswered question superseded after the newer one is answered", () => {
    const list = [q("a"), q("b", true)];
    expect(isSuperseded(list, list[0]!)).toBe(true);
    expect(currentQuestion(list)).toBeNull();
  });

  it("never marks an answered question", () => {
    const list = [q("a", true), q("b")];
    expect(isSuperseded(list, list[0]!)).toBe(false);
  });
});
