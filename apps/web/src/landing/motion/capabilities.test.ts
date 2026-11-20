import { describe, expect, it } from "vitest";
import {
  canRunScene,
  hasFinePointer,
  hasWebGL,
  prefersReducedMotion,
  type EnvLike,
} from "./capabilities";

const media =
  (matching: string[]): EnvLike["matchMedia"] =>
  (query) => ({
    matches: matching.includes(query),
  });

const canvasEnv = (context: unknown): EnvLike["document"] => ({
  createElement: () => ({ getContext: () => context }),
});

describe("capability detection", () => {
  it("is safe with an empty environment", () => {
    expect(prefersReducedMotion({})).toBe(false);
    expect(hasFinePointer({})).toBe(false);
    expect(hasWebGL({})).toBe(false);
    expect(canRunScene({})).toBe(false);
  });

  it("detects reduced motion", () => {
    const env = { matchMedia: media(["(prefers-reduced-motion: reduce)"]) };
    expect(prefersReducedMotion(env)).toBe(true);
  });

  it("detects a fine pointer", () => {
    const env = { matchMedia: media(["(hover: hover) and (pointer: fine)"]) };
    expect(hasFinePointer(env)).toBe(true);
  });

  it("detects WebGL and survives a throwing canvas", () => {
    expect(hasWebGL({ document: canvasEnv({}) })).toBe(true);
    expect(hasWebGL({ document: canvasEnv(null) })).toBe(false);
    expect(
      hasWebGL({
        document: {
          createElement: () => {
            throw new Error("blocked");
          },
        },
      }),
    ).toBe(false);
  });

  it("runs the scene only with motion allowed and WebGL available", () => {
    const withGl = canvasEnv({});
    expect(canRunScene({ matchMedia: media([]), document: withGl })).toBe(true);
    expect(
      canRunScene({
        matchMedia: media(["(prefers-reduced-motion: reduce)"]),
        document: withGl,
      }),
    ).toBe(false);
    expect(
      canRunScene({ matchMedia: media([]), document: canvasEnv(null) }),
    ).toBe(false);
  });
});
