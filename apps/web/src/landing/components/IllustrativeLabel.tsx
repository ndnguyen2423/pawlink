type IllustrativeLabelProps = {
  children?: React.ReactNode;
  className?: string;
};

/** A visible label for fictional content (FR-043, SC-006). */
export function IllustrativeLabel({
  children = "Nội dung minh họa",
  className,
}: IllustrativeLabelProps) {
  return (
    <span className={`illustrative-label ${className ?? ""}`.trim()}>
      {children}
    </span>
  );
}
