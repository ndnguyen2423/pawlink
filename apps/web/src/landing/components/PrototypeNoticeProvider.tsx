"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { copy } from "../content/copy";
import { notices } from "../content/notices";
import type { NoticeActionKey } from "../content/types";
import { ModalDialog } from "./ModalDialog";

type NoticeContextValue = {
  /** Opens the prototype notice. Pass the element to focus after it closes. */
  openNotice: (
    key: NoticeActionKey,
    returnFocusTo?: HTMLElement | null,
  ) => void;
};

const NoticeContext = createContext<NoticeContextValue | null>(null);

export function useNotice(): NoticeContextValue {
  const value = useContext(NoticeContext);
  if (!value)
    throw new Error("useNotice must be used inside PrototypeNoticeProvider");
  return value;
}

/** One shared dialog for every action that needs an account or a backend. */
export function PrototypeNoticeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [active, setActive] = useState<NoticeActionKey | null>(null);
  const [returnTarget, setReturnTarget] = useState<HTMLElement | null>(null);

  const openNotice = useCallback(
    (key: NoticeActionKey, returnFocusTo?: HTMLElement | null) => {
      setReturnTarget(returnFocusTo ?? null);
      setActive(key);
    },
    [],
  );

  const value = useMemo(() => ({ openNotice }), [openNotice]);
  const notice = active ? notices[active] : null;

  return (
    <NoticeContext.Provider value={value}>
      {children}
      <ModalDialog
        open={notice !== null}
        onClose={() => setActive(null)}
        title={notice?.title ?? copy.dialog.noticeFallbackTitle}
        className="notice-dialog"
        returnFocusTo={() => returnTarget ?? undefined}
      >
        {notice ? (
          <div className="notice">
            <p className="badge notice-badge">{copy.dialog.noticeBadge}</p>
            <p className="notice-step">
              <strong>{copy.dialog.noticeStep}</strong> {notice.realStep}
            </p>
            <p>{notice.message}</p>
            {notice.nextSteps ? (
              <>
                <p className="notice-next">{copy.dialog.noticeNext}</p>
                <ol className="notice-steps">
                  {notice.nextSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </>
            ) : null}
            <a className="btn secondary" href="/discover">
              Tìm thú cưng đang nhận nuôi
            </a>
            <button
              type="button"
              className="btn"
              onClick={() => setActive(null)}
            >
              {copy.dialog.noticeOk}
            </button>
          </div>
        ) : null}
      </ModalDialog>
    </NoticeContext.Provider>
  );
}
