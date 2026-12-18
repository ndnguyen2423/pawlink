"use client";

import { useJourneyChooser } from "./JourneyChooserProvider";

type ChooserButtonProps = {
  className?: string;
  children: React.ReactNode;
  /** Element to focus after the chooser closes; return null/undefined for the default. */
  returnFocusTo?: () => HTMLElement | null | undefined;
};

/** A button that opens the journey chooser. */
export function ChooserButton({
  className,
  children,
  returnFocusTo,
}: ChooserButtonProps) {
  const { openChooser } = useJourneyChooser();
  return (
    <button
      type="button"
      className={className}
      onClick={() => openChooser(returnFocusTo?.())}
    >
      {children}
    </button>
  );
}
