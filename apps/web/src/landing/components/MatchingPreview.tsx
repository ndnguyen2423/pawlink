import Image from "next/image";
import { copy } from "../content/copy";
import { matchingExample } from "../content/matching";
import { pets } from "../content/pets";
import { IllustrativeLabel } from "./IllustrativeLabel";
import { SectionHeading } from "./SectionHeading";

/** Static preview of AI Matching. There is no input anywhere in this section. */
export function MatchingPreview() {
  const { request, interpretedCriteria, suggestion, limits } = matchingExample;
  const pet = pets.find((p) => p.id === suggestion.petId);
  if (!pet) return null;

  const required = interpretedCriteria.filter((c) => c.kind === "required");
  const preferences = interpretedCriteria.filter(
    (c) => c.kind === "preference",
  );

  return (
    <section
      id="matching"
      data-section
      tabIndex={-1}
      className="section wrap matching"
      aria-labelledby="matching-title"
    >
      <SectionHeading
        id="matching-title"
        eyebrow={copy.matching.eyebrow}
        intro={copy.matching.intro}
      >
        {copy.matching.titleLines[0]}
        <br />
        <em>{copy.matching.titleLines[1]}</em>
      </SectionHeading>

      <p className="matching-label">
        <IllustrativeLabel>{copy.matching.label}</IllustrativeLabel>
        <span>{copy.matching.labelNote}</span>
      </p>

      <div className="matching-grid">
        <div className="matching-card matching-request" data-reveal>
          <h3>{copy.matching.requestTitle}</h3>
          <blockquote>&ldquo;{request}&rdquo;</blockquote>
        </div>

        <div className="matching-card matching-criteria" data-reveal>
          <h3>{copy.matching.criteriaTitle}</h3>
          <div role="group" aria-label={copy.matching.required}>
            <p className="criteria-title">{copy.matching.required}</p>
            <ul>
              {required.map((c) => (
                <li key={c.label} className="criterion required">
                  {c.label}
                </li>
              ))}
            </ul>
          </div>
          <div role="group" aria-label={copy.matching.preferences}>
            <p className="criteria-title">{copy.matching.preferences}</p>
            <ul>
              {preferences.map((c) => (
                <li key={c.label} className="criterion">
                  {c.label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="matching-card matching-suggestion" data-reveal>
          <h3>{copy.matching.suggestionTitle}</h3>
          <div className="suggestion-head">
            <div className={`suggestion-photo backdrop-${pet.backdrop}`}>
              <Image
                src={pet.portrait.src}
                alt={pet.portrait.alt}
                width={pet.portrait.width}
                height={pet.portrait.height}
                sizes="120px"
              />
            </div>
            <div>
              <p className="suggestion-name">{pet.name}</p>
              <p className="suggestion-meta">
                {pet.ageLabel} · {pet.breed}
              </p>
            </div>
          </div>
          <p>{suggestion.explanation}</p>
          <ul className="fact-list" aria-label={copy.matching.factsLabel}>
            {suggestion.knownFacts.map((fact) => (
              <li key={fact} className="fact">
                {fact}
              </li>
            ))}
            {suggestion.unknownFacts.map((fact) => (
              <li key={fact} className="fact unknown">
                {fact}: {copy.matching.unknownSuffix}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <aside
        className="matching-limits"
        aria-label={copy.matching.limitsLabel}
        data-reveal
      >
        <h3>{copy.matching.limitsLabel}</h3>
        <ul>
          {limits.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </aside>
      <a className="btn primary" href="/matching">
        Đăng nhập để tìm thú bằng AI
      </a>
    </section>
  );
}
