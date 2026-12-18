import { NavLink } from "./nav-link";
import { hasShelterPages } from "./navigation";
import "./navigation.css";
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
  return (
    <>
      <a className="skip" href="#main">
        Chuyển đến nội dung chính
      </a>
      <PublicHeader actor={actor} />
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
export function PublicHeader({ actor }: { actor: Actor | null }) {
  const c = identityCopy.nav;
  return (
    <header className="site-header app-header">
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
          <NavLink href="/">{petCopy.nav.home}</NavLink>
          <NavLink href="/discover" sections={["/discover", "/pets"]}>
            {petCopy.nav.discover}
          </NavLink>
          <NavLink href="/faq">Hỏi đáp</NavLink>
          {actor?.role === "User" ? (
            <>
              {process.env.NEXT_PUBLIC_HAS_MATCHING_PAGE === "true" ? (
                <NavLink href="/matching">Gợi ý AI</NavLink>
              ) : (
                <a href="/#matching">Ví dụ AI</a>
              )}
              <NavLink
                href="/me/requests"
                sections={["/me/requests", "/applications"]}
              >
                {c.myRequests}
              </NavLink>
              <NavLink href="/me/intake">{c.myIntake}</NavLink>
            </>
          ) : null}
          {actor?.role === "Staff" && actor.shelterIds.length > 0 ? (
            <>
              <NavLink href="/staff/applications">{c.staffWorkspace}</NavLink>
              <NavLink href="/staff/pets">Hồ sơ thú</NavLink>
              {hasShelterPages ? (
                <NavLink href="/staff/shelters">Quản lý trạm</NavLink>
              ) : null}
              <NavLink href="/staff/intake">{c.staffIntake}</NavLink>
            </>
          ) : null}
          {actor?.role === "Admin" ? (
            <NavLink href="/admin/users" sections={["/admin"]}>
              {c.admin}
            </NavLink>
          ) : null}
          {actor && actor.role !== "Admin" ? (
            <NavLink href="/notifications">{c.notifications}</NavLink>
          ) : null}
          {actor ? (
            actor.role === "User" &&
            process.env.NEXT_PUBLIC_HAS_PROFILE_PAGE === "true" ? (
              <div className="public-signout">
                <NavLink
                  href="/me/profile"
                  className="btn secondary small profile-link"
                  aria-label={c.profile}
                  title={`${c.profile}: ${actor.displayName}`}
                >
                  <span className="profile-link-name">{actor.displayName}</span>
                  <span className="profile-link-label">{c.profile}</span>
                </NavLink>
              </div>
            ) : (
              <form action={signOutAction} className="public-signout">
                <span className="public-user">{actor.displayName}</span>
                <button type="submit" className="btn secondary small">
                  {c.signOut}
                </button>
              </form>
            )
          ) : (
            <>
              <NavLink href="/sign-in">{c.signIn}</NavLink>
              <NavLink href="/register">{c.register}</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
