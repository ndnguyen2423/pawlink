import { describe, expect, it } from "vitest";
import { createWatchdog } from "./watchdog";

const feed = (
  w: ReturnType<typeof createWatchdog>,
  ms: number,
  frames: number,
) => {
  let level = w.level;
  for (let i = 0; i < frames; i += 1) level = w.record(ms);
  return level;
};

describe("frame watchdog", () => {
  const options = { windowSize: 10, slowMs: 28, windowsToStep: 2 };

  it("stays at full quality while frames are fast", () => {
    const w = createWatchdog(options);
    expect(feed(w, 16, 200)).toBe("full");
  });

  it("steps down only after consecutive slow windows", () => {
    const w = createWatchdog(options);
    expect(feed(w, 40, 10)).toBe("full"); // one slow window is not enough
    expect(feed(w, 40, 10)).toBe("lowRes"); // two in a row steps down
  });

  it("resets the count when a fast window breaks the streak", () => {
    const w = createWatchdog(options);
    feed(w, 40, 10);
    feed(w, 16, 10);
    expect(feed(w, 40, 10)).toBe("full");
  });

  it("walks through every level and then stops", () => {
    const w = createWatchdog(options);
    expect(feed(w, 40, 20)).toBe("lowRes");
    expect(feed(w, 40, 20)).toBe("fewer");
    expect(feed(w, 40, 20)).toBe("stopped");
  });

  it("never recovers once it has stepped down", () => {
    const w = createWatchdog(options);
    feed(w, 40, 20);
    expect(w.level).toBe("lowRes");
    expect(feed(w, 8, 500)).toBe("lowRes");
    feed(w, 40, 40);
    expect(w.level).toBe("stopped");
    expect(feed(w, 8, 500)).toBe("stopped");
  });
});
