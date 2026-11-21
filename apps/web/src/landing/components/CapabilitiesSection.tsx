import Image from "next/image";
import { capabilities } from "../content/capabilities";
import { copy } from "../content/copy";
import { SectionHeading } from "./SectionHeading";

/** "What PawLink helps with": the seven approved MVP capabilities only. */
export function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      data-section
      tabIndex={-1}
      className="section wrap capabilities"
      aria-labelledby="capabilities-title"
    >
      <SectionHeading
        id="capabilities-title"
        eyebrow={copy.capabilities.eyebrow}
        intro={copy.capabilities.intro}
      >
        {copy.capabilities.titleLines[0]}
        <br />
        <em>{copy.capabilities.titleLines[1]}</em>
      </SectionHeading>
      <ul className="capability-grid">
        {capabilities.map((capability, index) => (
          <li key={capability.id} className="capability-card" data-reveal>
            <span className="capability-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3>{capability.title}</h3>
            <p>{capability.summary}</p>
          </li>
        ))}
        <li className="capability-art" aria-hidden="true">
          <Image
            src="/landing/images/art-house.webp"
            alt=""
            width={320}
            height={300}
            sizes="260px"
          />
        </li>
      </ul>
    </section>
  );
}
