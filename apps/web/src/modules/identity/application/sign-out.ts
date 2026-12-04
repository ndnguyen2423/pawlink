import type { SessionRepository, SessionTokens } from "./ports";

/**
 * UC03. Removes the session record so the old token stops working at once.
 * An expired or unknown token is not an error; the caller still clears the cookie.
 */
export async function signOut(
  deps: { sessions: SessionRepository; tokens: SessionTokens },
  token: string | undefined,
): Promise<void> {
  if (!token) return;
  await deps.sessions.delete(deps.tokens.hashOf(token));
}
