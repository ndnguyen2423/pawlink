import Image from "next/image";
import { copy } from "../content/copy";

/** Hero: purpose, two paths, and the reused mascot art. Fully static markup. */
export function Hero() {
  return (
    <section
      id="top"
      data-section
      tabIndex={-1}
      className="hero wrap"
      aria-labelledby="hero-title"
    >
      <div className="hero-copy">
        <p className="eyebrow pill">
          <span aria-hidden="true">✿</span> {copy.hero.eyebrow}
        </p>
        <h1 id="hero-title">
          {copy.hero.titleLines[0]}
          <br />
          {copy.hero.titleLines[1]}
          <br />
          <span>{copy.hero.titleLines[2]}</span>
        </h1>
        <p className="lead hero-description">{copy.hero.lead}</p>
        <div className="button-row">
          <a className="btn" href="#pets">
            {copy.hero.primary} <span aria-hidden="true">↗</span>
          </a>
          <a className="btn secondary" href="#intake">
            {copy.hero.secondary} <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <div className="hero-art">
        <div className="hero-frame">
          <Image
            src="/landing/images/hero-mascots.webp"
            alt={copy.hero.imageAlt}
            width={1000}
            height={1000}
            priority
            sizes="(min-width: 1024px) 640px, 90vw"
          />
        </div>
        {/* The 3D layer mounts here when motion and WebGL are available. */}
        <div className="hero-scene" data-hero-scene aria-hidden="true" />
        <div className="floating-card home-note" aria-hidden="true">
          <span className="round-icon mint">⌂</span>
          <span>
            {copy.hero.noteLines[0]}
            <br />
            <strong>{copy.hero.noteLines[1]}</strong>
          </span>
        </div>
      </div>
    </section>
  );
}
