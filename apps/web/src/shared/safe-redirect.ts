/**
 * Accepts only a same-origin relative path for a post-sign-in redirect.
 * Anything else (absolute URLs, protocol-relative `//host`, backslashes,
 * control characters) falls back, so `next` cannot be used as an open redirect.
 */
export function safeNextPath(
  next: string | undefined,
  fallback = "/discover",
): string {
  if (!next) return fallback;
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;
  if (next.includes("\\")) return fallback;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(next)) return fallback;
  return next;
}
