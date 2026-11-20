import Image from "next/image";
import { copy } from "../content/copy";
import { CurrentYear } from "./CurrentYear";

/** Footer: section links, tagline, `.example` contact, and the prototype note. */
export function SiteFooter() {
  const buildYear = new Date().getFullYear();
  return (
    <footer className="site-footer wrap">
      <div className="footer-top">
        <div>
          <a className="logo" href="#top" aria-label={copy.footer.logoLabel}>
            <Image
              src="/landing/brand/wordmark.svg"
              alt=""
              width={162}
              height={39}
            />
          </a>
          <p>{copy.footer.tagline}</p>
        </div>
        <nav aria-label={copy.footer.findLabel}>
          <strong>{copy.footer.findTitle}</strong>
          <a href="#pets">{copy.footer.links.pets}</a>
          <a href="#adoption">{copy.footer.links.adoption}</a>
        </nav>
        <nav aria-label={copy.footer.learnLabel}>
          <strong>{copy.footer.learnTitle}</strong>
          <a href="#intake">{copy.footer.links.intake}</a>
          <a href="#matching">{copy.footer.links.matching}</a>
          <a href="#faq">{copy.footer.links.faq}</a>
        </nav>
        <div>
          <strong>{copy.footer.helloTitle}</strong>
          <a href={`mailto:${copy.footer.email}`}>{copy.footer.email}</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © <CurrentYear fallback={buildYear} /> PawLink. {copy.footer.made}
        </span>
        <span>{copy.footer.disclaimer}</span>
      </div>
    </footer>
  );
}
