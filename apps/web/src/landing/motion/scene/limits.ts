// Motion limits for the hero scene, from FR-029. The unit tests pin these
// values so they cannot drift from the spec without a deliberate change.
export const SCENE_LIMITS = {
  /** Objects drift at most this far from their resting position, in CSS px. */
  driftPx: 20,
  /** One full drift cycle lasts at least this long, in seconds. */
  minDriftCycleSeconds: 8,
  /** Objects turn no faster than one full turn per this many seconds. */
  secondsPerFullRotation: 20,
  /** Largest shift in response to pointer movement, in CSS px. */
  pointerShiftPx: 24,
  /** Largest shift in response to scroll position, in CSS px. */
  scrollShiftPx: 40,
} as const;
