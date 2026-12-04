import { Page } from "@repo/ui/shell";
import { Tile } from "@repo/ui/tile";
import { identityCopy } from "../../modules/identity/ui/copy";
import { safeNextPath } from "../../shared/safe-redirect";
import { AuthShell } from "../_components/auth-shell";
import { RegisterForm } from "./register-form";

export const dynamic = "force-dynamic";
export const metadata = { title: `${identityCopy.register.title} | PawLink` };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const destination = safeNextPath(Array.isArray(next) ? next[0] : next, "");
  const t = identityCopy.register;
  const signInHref = destination
    ? `/sign-in?next=${encodeURIComponent(destination)}`
    : "/sign-in";
  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="register-title">
          <h1 id="register-title">{t.heading}</h1>
          <p className="lead">{t.lead}</p>
        </section>
        <Tile color="cream">
          <div className="pl-form">
            <RegisterForm next={destination} />
            <p>
              {t.haveAccount}{" "}
              <a className="pl-link" href={signInHref}>
                {t.signIn}
              </a>
            </p>
          </div>
        </Tile>
      </Page>
    </AuthShell>
  );
}
