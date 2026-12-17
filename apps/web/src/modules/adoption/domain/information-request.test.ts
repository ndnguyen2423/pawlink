import { describe, expect, it } from "vitest";
import { currentQuestion, isSuperseded } from "./information-request";

const q = (id: string, minute: number, answered = false) => ({
  id,
  askedAt: new Date(Date.UTC(2030, 0, 1, 0, minute)),
  answeredAt: answered ? new Date(Date.UTC(2030, 0, 2)) : null,
});

describe("current question", () => {
  it("is null when nothing is open", () => {
    expect(currentQuestion([])).toBeNull();
    expect(currentQuestion([q("a", 1, true)])).toBeNull();
  });

  it("is the newest unanswered question, whatever the list order", () => {
    const list = [q("a", 1), q("b", 2), q("c", 3, true)];
    expect(currentQuestion(list)?.id).toBe("b");
    expect(currentQuestion([...list].reverse())?.id).toBe("b");
  });

  it("breaks a tie by the larger id", () => {
    const list = [q("a", 5), q("b", 5)];
    expect(currentQuestion(list)?.id).toBe("b");
    expect(currentQuestion([...list].reverse())?.id).toBe("b");
  });

  it("marks only older unanswered questions as superseded", () => {
    const list = [q("a", 1), q("b", 2), q("c", 0, true)];
    expect(isSuperseded(list, list[0]!)).toBe(true);
    expect(isSuperseded(list, list[1]!)).toBe(false);
    expect(isSuperseded(list, list[2]!)).toBe(false);
  });
});
