import Image from "next/image";
import type { ReactNode } from "react";
import type { Actor } from "../../modules/identity/domain/actor";
import { identityCopy } from "../../modules/identity/ui/copy";
import { petCopy } from "../../modules/pet/ui/labels";
import { signOutAction } from "../_auth/actions";

/**
 * Header and footer for the public and signed-in screens. They reuse the
 * landing page's clay classes but link between pages instead of scrolling to
 * sections. Pass `actor` to show the signed-in navigation.
 */
export function PublicShell({
  children,
  actor = null,
}: {
  children: ReactNode;
  actor?: Actor | null;
}) {
  const c = identityCopy.nav;
  return (
    <>
      <a className="skip" href="#main">
        Chuyển đến nội dung chính
      </a>
      <header className="site-header">
        <div className="wrap site-header-inner">
          <a className="logo" href="/" aria-label={petCopy.nav.logo}>
            <Image
              src="/landing/brand/wordmark.svg"
              alt=""
              width={202}
              height={48}
              priority
            />
          </a>
          <nav aria-label={petCopy.nav.label} className="public-nav">
            <a href="/">{petCopy.nav.home}</a>
            <a href="/discover">{petCopy.nav.discover}</a>
            {actor?.role === "User" ? (
              <>
                <a href="/me/requests">{c.myRequests}</a>
                <a href="/me/intake">{c.myIntake}</a>
              </>
            ) : null}
            {actor?.role === "Staff" ? (
              <>
                <a href="/staff/applications">{c.staffWorkspace}</a>
                <a href="/staff/intake">{c.staffIntake}</a>
              </>
            ) : null}
            {actor ? <a href="/notifications">{c.notifications}</a> : null}
            {actor ? (
              <form action={signOutAction} className="public-signout">
                <span className="public-user">{actor.displayName}</span>
                <button type="submit" className="btn secondary small">
                  {c.signOut}
                </button>
              </form>
            ) : (
              <>
                <a href="/sign-in">{c.signIn}</a>
                <a href="/register">{c.register}</a>
              </>
            )}
          </nav>
        </div>
      </header>
      {children}
      <footer className="site-footer wrap">
        <div className="footer-bottom">
          <span>© PawLink.</span>
          <span>{petCopy.footer.note}</span>
        </div>
      </footer>
    </>
  );
}
