type SectionHeadingProps = {
  id: string;
  eyebrow: string;
  children: React.ReactNode;
  intro?: React.ReactNode;
  align?: "start" | "center";
};

/** Eyebrow, heading, and intro for a page section. `id` is the heading id. */
export function SectionHeading({
  id,
  eyebrow,
  children,
  intro,
  align = "start",
}: SectionHeadingProps) {
  return (
    <div className={`section-heading ${align === "center" ? "center" : ""}`}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id}>{children}</h2>
      </div>
      {intro ? <p className="section-intro">{intro}</p> : null}
    </div>
  );
}
