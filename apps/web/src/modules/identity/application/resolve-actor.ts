import type { Clock } from "../../../shared/clock";
import type { Actor } from "../domain/actor";
import type {
  MembershipReader,
  SessionRepository,
  SessionTokens,
  UserRepository,
} from "./ports";

export interface ResolveActorDeps {
  sessions: SessionRepository;
  users: UserRepository;
  memberships: MembershipReader;
  tokens: SessionTokens;
  clock: Clock;
}

/**
 * Resolves the acting person from the session token on every protected
 * request: the user must be Active and Staff scope is read from the database,
 * so a revoked membership takes effect immediately (design D2, D3).
 * Returns null for a guest, an unknown token, or an expired session.
 */
export async function resolveActor(
  deps: ResolveActorDeps,
  token: string | undefined,
): Promise<Actor | null> {
  if (!token) return null;
  const session = await deps.sessions.findActive(
    deps.tokens.hashOf(token),
    deps.clock.now(),
  );
  if (!session) return null;
  const user = await deps.users.findById(session.userId);
  if (!user || user.status !== "Active") return null;
  const shelterIds =
    user.role === "Staff"
      ? await deps.memberships.activeShelterIds(user.id)
      : [];
  return {
    userId: user.id,
    role: user.role,
    displayName: user.displayName,
    shelterIds,
  };
}
