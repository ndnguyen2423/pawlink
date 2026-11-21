import { describe, expect, it } from "vitest";
import { SCENE_LIMITS } from "./limits";

describe("hero scene motion limits (FR-029)", () => {
  it("match the spec", () => {
    expect(SCENE_LIMITS.driftPx).toBe(20);
    expect(SCENE_LIMITS.minDriftCycleSeconds).toBe(8);
    expect(SCENE_LIMITS.secondsPerFullRotation).toBe(20);
    expect(SCENE_LIMITS.pointerShiftPx).toBe(24);
    expect(SCENE_LIMITS.scrollShiftPx).toBe(40);
  });
});
