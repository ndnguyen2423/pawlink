// Capability detection for motion features. Every helper is safe on the server
// and accepts an injected environment so it can be tested without a browser.

export type MediaQueryResultLike = { matches: boolean };

export type EnvLike = {
  matchMedia?: (query: string) => MediaQueryResultLike;
  document?: {
    createElement: (tag: string) => {
      getContext?: (type: string) => unknown;
    };
  };
};

function defaultEnv(): EnvLike {
  return typeof window === "undefined" ? {} : (window as unknown as EnvLike);
}

/** True when the visitor asked the system for reduced motion. */
export function prefersReducedMotion(env: EnvLike = defaultEnv()): boolean {
  return env.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

/** True when a precise hover-capable pointer (mouse, trackpad) is present. */
export function hasFinePointer(env: EnvLike = defaultEnv()): boolean {
  return (
    env.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false
  );
}

/** True when a throwaway canvas can create a WebGL context. */
export function hasWebGL(env: EnvLike = defaultEnv()): boolean {
  try {
    const canvas = env.document?.createElement("canvas");
    if (!canvas?.getContext) return false;
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** The 3D scene runs only when motion is allowed and WebGL works. */
export function canRunScene(env: EnvLike = defaultEnv()): boolean {
  return !prefersReducedMotion(env) && hasWebGL(env);
}
