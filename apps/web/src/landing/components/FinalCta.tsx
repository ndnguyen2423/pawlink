import Image from "next/image";
import { copy } from "../content/copy";
import { ChooserButton } from "./ChooserButton";

/** Final call to action: opens the journey chooser. */
export function FinalCta() {
  return (
    <section
      id="start"
      data-section
      tabIndex={-1}
      className="wrap final-cta"
      aria-labelledby="start-title"
    >
      <Image
        className="cta-art cta-art-left"
        src="/landing/images/art-paw.webp"
        alt=""
        width={220}
        height={210}
        sizes="200px"
        aria-hidden="true"
      />
      <div className="cta-copy">
        <p className="eyebrow">{copy.finalCta.eyebrow}</p>
        <h2 id="start-title">
          {copy.finalCta.titleLines[0]}
          <br />
          {copy.finalCta.titleLines[1]}
        </h2>
        <p className="lead">{copy.finalCta.lead}</p>
        <ChooserButton className="btn">
          {copy.finalCta.button} <span aria-hidden="true">↗</span>
        </ChooserButton>
      </div>
      <Image
        className="cta-art cta-art-right"
        src="/landing/images/art-heart.webp"
        alt=""
        width={220}
        height={200}
        sizes="200px"
        aria-hidden="true"
      />
    </section>
  );
}
