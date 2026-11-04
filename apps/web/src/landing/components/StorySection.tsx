import Image from "next/image";
import { copy } from "../content/copy";
import { stories } from "../content/story";
import { SectionHeading } from "./SectionHeading";

/** Illustrative stories. Fictional, labeled, and with no ratings. */
export function StorySection() {
  return (
    <section
      id="stories"
      data-section
      tabIndex={-1}
      className="stories section"
      aria-labelledby="stories-title"
    >
      <div className="wrap">
        <SectionHeading
          id="stories-title"
          eyebrow={copy.stories.eyebrow}
          intro={copy.stories.intro}
        >
          {copy.stories.titleLines[0]}
          <br />
          <em>{copy.stories.titleLines[1]}</em>
        </SectionHeading>
        <div className="story-grid">
          {stories.map((story) => (
            <article key={story.id} className="story-card" data-reveal>
              <div className="story-photo">
                <Image
                  src={story.image.src}
                  alt={story.image.alt}
                  width={story.image.width}
                  height={story.image.height}
                  sizes="(min-width: 1024px) 600px, 90vw"
                />
                <span className="photo-tag">{story.label}</span>
              </div>
              <blockquote>&ldquo;{story.quote}&rdquo;</blockquote>
              <p className="story-byline">
                <strong>{story.title}</strong>
                <span>{story.byline}</span>
              </p>
            </article>
          ))}
        </div>
        <p className="story-note">{copy.stories.note}</p>
      </div>
    </section>
  );
}
