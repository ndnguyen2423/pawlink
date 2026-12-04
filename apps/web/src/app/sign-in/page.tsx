import { Page } from "@repo/ui/shell";
import { FormMessage } from "@repo/ui/form";
import { Tile } from "@repo/ui/tile";
import { identityCopy } from "../../modules/identity/ui/copy";
import { safeNextPath } from "../../shared/safe-redirect";
import { AuthShell } from "../_components/auth-shell";
import { SignInForm } from "./sign-in-form";

export const dynamic = "force-dynamic";
export const metadata = { title: `${identityCopy.signIn.title} | PawLink` };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; registered?: string }>;
}) {
  const { next, registered } = await searchParams;
  const destination = safeNextPath(Array.isArray(next) ? next[0] : next, "");
  const t = identityCopy.signIn;
  const registerHref = destination
    ? `/register?next=${encodeURIComponent(destination)}`
    : "/register";
  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="signin-title">
          <h1 id="signin-title">{t.heading}</h1>
          <p className="lead">{t.lead}</p>
        </section>
        <Tile color="cream">
          <div className="pl-form">
            {registered ? (
              <FormMessage tone="info">{t.registered}</FormMessage>
            ) : null}
            <SignInForm next={destination} />
            <p>
              {t.noAccount}{" "}
              <a className="pl-link" href={registerHref}>
                {t.register}
              </a>
            </p>
          </div>
        </Tile>
      </Page>
    </AuthShell>
  );
}
