import Image from "next/image";
import { copy } from "../content/copy";
import type { Journey } from "../content/types";
import { SectionHeading } from "./SectionHeading";

type JourneySectionProps = {
  journey: Journey;
  eyebrow: string;
  tone?: "cream" | "plain";
  art: { src: string; width: number; height: number };
  /** Optional call to action shown under the steps. */
  cta?: React.ReactNode;
};

/** One journey: numbered steps, a progress rail, and the required notes. */
export function JourneySection({
  journey,
  eyebrow,
  tone = "plain",
  art,
  cta,
}: JourneySectionProps) {
  const titleId = `${journey.id}-title`;
  const [first, second] = journey.heading.split("\n");

  return (
    <section
      id={journey.id}
      data-section
      tabIndex={-1}
      className={`journey journey-${tone}`}
      aria-labelledby={titleId}
    >
      <div className="wrap journey-inner">
        <SectionHeading id={titleId} eyebrow={eyebrow} intro={journey.intro}>
          {first}
          <br />
          <em>{second}</em>
        </SectionHeading>

        <div className="journey-layout">
          <div className="journey-main" data-journey={journey.id}>
            <div className="journey-rail" data-journey-rail aria-hidden="true">
              <span className="journey-rail-fill" data-journey-fill />
            </div>
            <ol className="journey-steps">
              {journey.steps.map((step) => (
                <li key={step.order} data-step={step.order} data-reveal>
                  <span className="step-number" aria-hidden="true">
                    {step.order}
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            {cta ? <div className="journey-cta">{cta}</div> : null}
          </div>

          <aside
            className="journey-notes"
            aria-label={copy.journeys.notesTitle}
            data-reveal
          >
            <Image
              src={art.src}
              alt=""
              width={art.width}
              height={art.height}
              sizes="140px"
              aria-hidden="true"
            />
            <h3>{copy.journeys.notesTitle}</h3>
            <ul>
              {journey.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
