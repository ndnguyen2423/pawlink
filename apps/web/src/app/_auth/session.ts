import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Actor } from "../../modules/identity/domain/actor";
import { identityService } from "../../modules/identity/infrastructure";

export const SESSION_COOKIE = "pl_session";

/** True when the request reached the app over HTTPS (directly or through a proxy). */
async function isHttps(): Promise<boolean> {
  const proto = (await headers()).get("x-forwarded-proto");
  return proto === "https";
}

/** Server Actions and Route Handlers only: cookies cannot be set while rendering. */
export async function setSessionCookie(
  token: string,
  expiresAt: Date,
): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await isHttps(),
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function sessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/**
 * The acting person for this request, resolved on the server from the session
 * cookie (null for a guest). Memoized per request.
 */
export const getActor = cache(async (): Promise<Actor | null> => {
  return identityService().resolveActor(await sessionToken());
});

/** Redirects a guest to sign-in and returns the actor otherwise. */
export async function requireActor(nextPath: string): Promise<Actor> {
  const actor = await getActor();
  if (!actor) redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  return actor;
}
