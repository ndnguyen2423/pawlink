/** Offset (ms) of `zone` from UTC at the instant `t`. */
function offsetAt(zone: string, t: number): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(t));
  const n = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? "0");
  const wall = Date.UTC(
    n("year"),
    n("month") - 1,
    n("day"),
    n("hour"),
    n("minute"),
    n("second"),
  );
  return wall - Math.floor(t / 1000) * 1000;
}

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isKnownZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Turns a wall-clock date and time in `zone` into one absolute instant.
 * Returns null for malformed input, an impossible date, or a time that does
 * not exist in the zone (the skipped hour of a daylight-saving start). For
 * the repeated hour at a daylight-saving end the first occurrence is used.
 */
export function zonedToInstant(
  date: string,
  time: string,
  zone: string,
): Date | null {
  const d = DATE.exec(date);
  const t = TIME.exec(time);
  if (!d || !t || !isKnownZone(zone)) return null;
  const [y, mo, da] = [Number(d[1]), Number(d[2]), Number(d[3])];
  const [h, mi] = [Number(t[1]), Number(t[2])];
  const guess = Date.UTC(y, mo - 1, da, h, mi);
  if (new Date(guess).getUTCDate() !== da) return null; // 31 February and similar
  let instant = guess - offsetAt(zone, guess);
  const second = guess - offsetAt(zone, instant);
  if (second !== instant) {
    // Across an offset change: prefer the earlier instant that still matches.
    const candidates = [instant, second].sort((a, b) => a - b);
    const match = candidates.find((c) => c + offsetAt(zone, c) === guess);
    if (match === undefined) return null;
    instant = match;
  }
  return instant + offsetAt(zone, instant) === guess ? new Date(instant) : null;
}

/** The date and time to show a person, always naming the zone so both sides read the same moment. */
export function formatInZone(date: Date, zone: string): string {
  const text = new Intl.DateTimeFormat("vi-VN", {
    timeZone: zone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
  return `${text} (${zoneLabel(zone)})`;
}

/** A short zone name such as `GMT+7`. */
export function zoneLabel(zone: string): string {
  return (
    new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "short" })
      .formatToParts(new Date())
      .find((p) => p.type === "timeZoneName")?.value ?? zone
  );
}

/** `YYYY-MM-DD` and `HH:mm` of an instant in the zone, to prefill a form. */
export function toZonedFields(
  date: Date,
  zone: string,
): { date: string; time: string } {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(date);
  const g = (type: string) => p.find((x) => x.type === type)?.value ?? "";
  return {
    date: `${g("year")}-${g("month")}-${g("day")}`,
    time: `${g("hour")}:${g("minute")}`,
  };
}
