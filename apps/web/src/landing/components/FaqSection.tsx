import { copy } from "../content/copy";
import { faqDisclaimer, faqItems } from "../content/faq";
import { SectionHeading } from "./SectionHeading";

/** Adoption Guidance and FAQs. Native disclosure items need no script. */
export function FaqSection() {
  return (
    <section
      id="faq"
      data-section
      tabIndex={-1}
      className="section wrap faq"
      aria-labelledby="faq-title"
    >
      <SectionHeading
        id="faq-title"
        eyebrow={copy.faq.eyebrow}
        intro={faqDisclaimer}
      >
        {copy.faq.titleLines[0]}
        <br />
        <em>{copy.faq.titleLines[1]}</em>
      </SectionHeading>
      <div className="faq-list">
        <a className="btn secondary" href="/faq">
          Xem theo chủ đề
        </a>
        {faqItems.map((item) => (
          <details key={item.question} className="faq-item" data-reveal>
            <summary>
              <span>{item.question}</span>
              <span className="faq-icon" aria-hidden="true" />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
