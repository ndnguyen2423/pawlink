import type { ReactNode } from "react";
import { getActor } from "../_auth/session";
import { PublicShell } from "./public-chrome";

/** Server-rendered shell that resolves the signed-in actor for the header. */
export async function AuthShell({ children }: { children: ReactNode }) {
  const actor = await getActor();
  return <PublicShell actor={actor}>{children}</PublicShell>;
}
