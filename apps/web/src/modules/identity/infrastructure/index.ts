import type pg from "pg";
import type { Actor } from "../domain/actor";
import { systemClock, type Clock } from "../../../shared/clock";
import { getPool } from "../../../shared/db/pool";
import { register as registerUseCase } from "../application/register";
import { resolveActor as resolveActorUseCase } from "../application/resolve-actor";
import { signIn as signInUseCase } from "../application/sign-in";
import { listNotifications as listNotificationsUseCase } from "../application/notifications";
import { signOut as signOutUseCase } from "../application/sign-out";
import {
  PgMembershipReader,
  PgSessionRepository,
  PgUserRepository,
  scryptHasher,
  sessionTokens,
} from "./identity-adapters";
import {
  PgNotificationPublisher,
  PgNotificationReader,
} from "./pg-notifications";

const FAILURE_DELAY_MS = 300;

/** A hash of a throwaway password, verified when the email is unknown. */
let dummyHashPromise: Promise<string> | undefined;
const dummyHash = () =>
  (dummyHashPromise ??= scryptHasher.hash("not-a-real-password"));

export interface IdentityServiceOptions {
  clock?: Clock;
  failureDelay?: () => Promise<void>;
}

/** Identity use cases wired to PostgreSQL. */
export function createIdentityService(
  pool: pg.Pool,
  options: IdentityServiceOptions = {},
) {
  const users = new PgUserRepository(pool);
  const sessions = new PgSessionRepository(pool);
  const memberships = new PgMembershipReader(pool);
  const clock = options.clock ?? systemClock;
  const failureDelay =
    options.failureDelay ??
    (() => new Promise<void>((r) => setTimeout(r, FAILURE_DELAY_MS)));

  return {
    register: (raw: Record<string, unknown>) =>
      registerUseCase({ users, hasher: scryptHasher }, raw),
    signIn: async (email: string, password: string) =>
      signInUseCase(
        {
          users,
          sessions,
          memberships,
          hasher: scryptHasher,
          tokens: sessionTokens,
          clock,
          dummyHash: await dummyHash(),
          failureDelay,
        },
        email,
        password,
      ),
    signOut: (token: string | undefined) =>
      signOutUseCase({ sessions, tokens: sessionTokens }, token),
    resolveActor: (token: string | undefined) =>
      resolveActorUseCase(
        { sessions, users, memberships, tokens: sessionTokens, clock },
        token,
      ),
    listNotifications: (actor: Actor) =>
      listNotificationsUseCase(new PgNotificationReader(pool), actor),
  };
}

export type IdentityService = ReturnType<typeof createIdentityService>;

export function identityService(): IdentityService {
  return createIdentityService(getPool());
}

/** The notification port other contexts publish through (wired in the composition root). */
export function notificationPublisher(): PgNotificationPublisher {
  return new PgNotificationPublisher();
}
