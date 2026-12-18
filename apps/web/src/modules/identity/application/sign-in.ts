import type { Clock } from "../../../shared/clock";
import { normalizeEmail } from "../domain/registration";
import type { Actor } from "../domain/actor";
import { hasWorkspace } from "../domain/actor";
import {
  SESSION_TTL_MS,
  type MembershipReader,
  type PasswordHasher,
  type SessionRepository,
  type SessionTokens,
  type UserRepository,
} from "./ports";

export interface SignInDeps {
  users: UserRepository;
  sessions: SessionRepository;
  memberships: MembershipReader;
  hasher: PasswordHasher;
  tokens: SessionTokens;
  clock: Clock;
  /** Hash verified when the email is unknown so both failures take similar time. */
  dummyHash: string;
  /** A small pause after a failure; a no-op in tests. */
  failureDelay: () => Promise<void>;
}

export type SignInResult =
  | {
      kind: "ok";
      token: string;
      expiresAt: Date;
      actor: Actor;
      /** Where to send the actor: the dashboard or the staff workspace. */
      home: "dashboard" | "workspace" | "no_workspace" | "admin";
    }
  | { kind: "invalid_credentials" };

/**
 * UC02. A failure never says whether the email or the password was wrong and
 * creates no session. Staff scope is read from active memberships.
 */
export async function signIn(
  deps: SignInDeps,
  rawEmail: string,
  password: string,
): Promise<SignInResult> {
  const user = await deps.users.findByEmail(normalizeEmail(rawEmail));
  const verified = await deps.hasher.verify(
    password,
    user?.passwordHash ?? deps.dummyHash,
  );
  if (!user || !verified || user.status !== "Active") {
    await deps.failureDelay();
    return { kind: "invalid_credentials" };
  }

  const shelterIds =
    user.role === "Staff"
      ? await deps.memberships.activeShelterIds(user.id)
      : [];
  const actor: Actor = {
    userId: user.id,
    role: user.role,
    displayName: user.displayName,
    shelterIds,
  };

  const { token, hash } = deps.tokens.generate();
  const expiresAt = new Date(deps.clock.now().getTime() + SESSION_TTL_MS);
  await deps.sessions.create({ tokenHash: hash, userId: user.id, expiresAt });

  const home =
    user.role === "Admin"
      ? "admin"
      : user.role === "User"
        ? "dashboard"
        : hasWorkspace(actor)
          ? "workspace"
          : "no_workspace";
  return { kind: "ok", token, expiresAt, actor, home };
}
