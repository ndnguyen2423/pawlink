"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { copy } from "../content/copy";
import { navigateToSection } from "../lib/navigation";
import { ModalDialog } from "./ModalDialog";

type ChooserContextValue = {
  /** Opens the chooser. Pass the element to focus after it closes, if it is not the opener. */
  openChooser: (returnFocusTo?: HTMLElement | null) => void;
};

const ChooserContext = createContext<ChooserContextValue | null>(null);

export function useJourneyChooser(): ChooserContextValue {
  const value = useContext(ChooserContext);
  if (!value)
    throw new Error(
      "useJourneyChooser must be used inside JourneyChooserProvider",
    );
  return value;
}

const options = copy.chooser.options;

/** Journey chooser: exactly two options, each leading to its journey section. */
export function JourneyChooserProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // When an option is chosen, focus moves to the section, not back to the opener.
  const skipReturn = useRef(false);
  const returnTarget = useRef<HTMLElement | null>(null);
  const openChooser = useCallback((returnFocusTo?: HTMLElement | null) => {
    skipReturn.current = false;
    returnTarget.current = returnFocusTo ?? null;
    setOpen(true);
  }, []);
  const value = useMemo(() => ({ openChooser }), [openChooser]);

  return (
    <ChooserContext.Provider value={value}>
      {children}
      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title={copy.chooser.title}
        className="chooser-dialog"
        returnFocusTo={() =>
          skipReturn.current ? null : (returnTarget.current ?? undefined)
        }
      >
        <ul className="chooser-list">
          {options.map((option) => (
            <li key={option.id}>
              <a
                className="chooser-option"
                href={`#${option.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  skipReturn.current = true;
                  setOpen(false);
                  requestAnimationFrame(() => {
                    // Fall back to the plain hash if the section is missing.
                    if (!navigateToSection(option.id)) {
                      window.location.hash = option.id;
                    }
                  });
                }}
              >
                <strong>{option.title}</strong>
                <span>{option.body}</span>
              </a>
            </li>
          ))}
        </ul>
      </ModalDialog>
    </ChooserContext.Provider>
  );
}
