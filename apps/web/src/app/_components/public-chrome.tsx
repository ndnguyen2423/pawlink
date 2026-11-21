import Image from "next/image";
import type { ReactNode } from "react";
import { petCopy } from "../../modules/pet/ui/labels";

/**
 * Header and footer for the public pet screens. They reuse the landing page's
 * clay classes but link between pages instead of scrolling to sections.
 */
export function PublicShell({ children }: { children: ReactNode }) {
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
            <a href="/discover" aria-current="page">
              {petCopy.nav.discover}
            </a>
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
