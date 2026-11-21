"use client";

import { useEffect, useId, useRef } from "react";
import { copy } from "../content/copy";

const OPEN_EVENT = "pawlink:dialog-open";

type ModalDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
  /**
   * Element to focus after closing. Return undefined to use the element that
   * was focused when the dialog opened, or null to move no focus at all.
   */
  returnFocusTo?: () => HTMLElement | null | undefined;
};

/**
 * Native modal dialog: focus stays inside, Escape closes it, and clicking the
 * backdrop closes it. Only one dialog is open at a time, focus returns to the
 * opener, and the page behind it does not scroll (see globals.css).
 */
export function ModalDialog({
  open,
  onClose,
  title,
  children,
  className,
  returnFocusTo,
}: ModalDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const id = useId();
  const titleId = `${id}-title`;
  const onCloseRef = useRef(onClose);
  const returnRef = useRef(returnFocusTo);

  useEffect(() => {
    onCloseRef.current = onClose;
    returnRef.current = returnFocusTo;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      opener.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, id]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleClose = () => {
      const custom = returnRef.current?.();
      const target = custom === undefined ? opener.current : custom;
      onCloseRef.current();
      // Wait a frame so the page behind the dialog is interactive again.
      requestAnimationFrame(() => target?.focus());
    };
    const handleOtherOpened = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail !== id && dialog.open) {
        dialog.close();
      }
    };

    dialog.addEventListener("close", handleClose);
    window.addEventListener(OPEN_EVENT, handleOtherOpened);
    return () => {
      dialog.removeEventListener("close", handleClose);
      window.removeEventListener(OPEN_EVENT, handleOtherOpened);
    };
  }, [id]);

  return (
    <dialog
      ref={ref}
      className={`modal ${className ?? ""}`.trim()}
      aria-labelledby={titleId}
      onClick={(event) => {
        // The dialog element itself only receives clicks on its backdrop.
        if (event.target === event.currentTarget) {
          event.currentTarget.close();
        }
      }}
    >
      <div className="modal-body">
        <button
          type="button"
          className="icon-button modal-close"
          aria-label={copy.dialog.close}
          onClick={() => ref.current?.close()}
        >
          <span aria-hidden="true">×</span>
        </button>
        <h2 id={titleId} className="modal-title">
          {title}
        </h2>
        {open ? children : null}
      </div>
    </dialog>
  );
}
