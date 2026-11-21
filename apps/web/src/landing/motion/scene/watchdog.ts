// Frame-time watchdog for the hero scene. It steps quality down when frames are
// slow for several windows in a row, and never steps back up, so the scene
// cannot flip between levels.

export type WatchdogLevel = "full" | "lowRes" | "fewer" | "stopped";

const levels: readonly WatchdogLevel[] = ["full", "lowRes", "fewer", "stopped"];

export type WatchdogOptions = {
  /** Frames per measuring window. */
  windowSize?: number;
  /** A window is slow when its average frame time is above this, in ms. */
  slowMs?: number;
  /** Consecutive slow windows needed to step down one level. */
  windowsToStep?: number;
};

export function createWatchdog({
  windowSize = 60,
  slowMs = 28,
  windowsToStep = 2,
}: WatchdogOptions = {}) {
  let index = 0;
  let frames = 0;
  let total = 0;
  let slowStreak = 0;

  return {
    get level(): WatchdogLevel {
      return levels[index] ?? "stopped";
    },
    /** Record one frame time in ms and return the current level. */
    record(frameMs: number): WatchdogLevel {
      if (index >= levels.length - 1) return "stopped";
      frames += 1;
      total += frameMs;
      if (frames >= windowSize) {
        const average = total / frames;
        frames = 0;
        total = 0;
        slowStreak = average > slowMs ? slowStreak + 1 : 0;
        if (slowStreak >= windowsToStep) {
          index += 1;
          slowStreak = 0;
        }
      }
      return levels[index] ?? "stopped";
    },
  };
}
