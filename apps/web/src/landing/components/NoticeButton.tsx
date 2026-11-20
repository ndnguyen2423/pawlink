"use client";

import type { NoticeActionKey } from "../content/types";
import { useNotice } from "./PrototypeNoticeProvider";

type NoticeButtonProps = {
  action: NoticeActionKey;
  className?: string;
  children: React.ReactNode;
  /** Element to focus after the notice closes; return null/undefined for the default. */
  returnFocusTo?: () => HTMLElement | null | undefined;
};

/** A button for an action that needs an account or a backend. */
export function NoticeButton({
  action,
  className,
  children,
  returnFocusTo,
}: NoticeButtonProps) {
  const { openNotice } = useNotice();
  return (
    <button
      type="button"
      className={className}
      onClick={() => openNotice(action, returnFocusTo?.())}
    >
      {children}
    </button>
  );
}
