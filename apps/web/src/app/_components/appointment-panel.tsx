import { Button } from "@repo/ui/button";
import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import type { AppointmentItem } from "../../modules/appointment/application/queries";
import type { AppointmentType } from "../../modules/appointment/domain/appointment";
import { zoneLabel } from "../../modules/appointment/domain/time";
import {
  appointmentCopy,
  eventLabel,
  statusLabel,
  typeLabel,
} from "../../modules/appointment/ui/copy";
import {
  cancelAction,
  confirmAction,
  declineAction,
  handoverAction,
  noShowAction,
} from "../appointments/actions";
import {
  NewTimeForm,
  ProposeForm,
  VisitOutcomeForm,
} from "../appointments/appointment-forms";
import { formatDateTime } from "./format";

const t = appointmentCopy;

function Hidden({ id, returnTo }: { id: string; returnTo: string }) {
  return (
    <>
      <input type="hidden" name="appointmentId" value={id} />
      <input type="hidden" name="returnTo" value={returnTo} />
    </>
  );
}

/**
 * Appointments of one request for its owner or its shelter's Staff. Only the
 * actions the domain allows to this party in this status are shown; the server
 * checks them again on every submit.
 */
export function AppointmentPanel({
  items,
  offered,
  kind,
  requestId,
  returnTo,
  zone,
  notice,
  receiptHref,
}: {
  items: AppointmentItem[];
  offered: readonly AppointmentType[];
  kind: "adoption" | "intake";
  requestId: string;
  returnTo: string;
  zone: string;
  notice?: string | null;
  /** Staff of an intake request: where the receipt is confirmed. */
  receiptHref?: string;
}) {
  const zoneText = zoneLabel(zone);
  return (
    <Tile as="section" color="mint" aria-labelledby="appointments-title">
      <h2 id="appointments-title" style={{ fontSize: 24 }}>
        {t.title}
      </h2>
      <p style={{ margin: "8px 0 16px" }}>{t.lead}</p>
      {notice ? (
        <p className="pl-message" role="status">
          {t.notices[notice] ?? t.reasons[notice] ?? t.generic}
        </p>
      ) : null}

      {items.length === 0 ? <p>{t.empty}</p> : null}
      <ul className="notification-list">
        {items.map((a) => (
          <li key={a.id}>
            <Tile>
              <h3 style={{ fontSize: 20 }}>{typeLabel[a.type]}</h3>
              <p style={{ margin: "8px 0" }}>
                <Tag>{statusLabel[a.status]}</Tag>
              </p>
              <p>
                <strong>{a.startsAtText}</strong>
              </p>
              <p>
                {t.location}: {a.location}
              </p>
              <p className="notification-time">
                {t.proposedBy[a.proposedByRole]}
              </p>
              {a.absentParty ? <p>{t.absent[a.absentParty]}</p> : null}
              {a.reason && a.status !== "Pending Confirmation" ? (
                <p>{a.reason}</p>
              ) : null}

              <div className="pl-stack-lg" style={{ marginTop: 12 }}>
                {a.actions.includes("confirm") ? (
                  <form action={confirmAction}>
                    <Hidden id={a.id} returnTo={returnTo} />
                    <Button type="submit" variant="primary">
                      {t.actions.confirm}
                    </Button>
                  </form>
                ) : null}
                {a.actions.includes("decline") ? (
                  <form action={declineAction}>
                    <Hidden id={a.id} returnTo={returnTo} />
                    <Button type="submit">{t.actions.decline}</Button>
                  </form>
                ) : null}
                {a.actions.includes("counter") ||
                a.actions.includes("reschedule") ? (
                  <NewTimeForm
                    // A new status or choice remounts the form, so a form opened
                    // for an older state never survives a reload.
                    key={`${a.id}:${a.status}:${a.actions.includes("counter") ? "counter" : "reschedule"}`}
                    appointmentId={a.id}
                    intent={
                      a.actions.includes("counter") ? "counter" : "reschedule"
                    }
                    expectedStatus={a.status}
                    returnTo={returnTo}
                    label={
                      a.actions.includes("counter")
                        ? t.actions.counter
                        : t.actions.reschedule
                    }
                    zone={zoneText}
                    initial={{ ...a.startsAtFields, location: a.location }}
                    hideLocation={a.type === "Intake Handover"}
                  />
                ) : null}
                {a.actions.includes("record_outcome") &&
                a.type === "Adoption Visit" ? (
                  <VisitOutcomeForm appointmentId={a.id} returnTo={returnTo} />
                ) : null}
                {a.actions.includes("record_outcome") &&
                a.type === "Adoption Handover" ? (
                  <details>
                    <summary>{t.actions.handover}</summary>
                    <form className="pl-form" action={handoverAction}>
                      <Hidden id={a.id} returnTo={returnTo} />
                      <p>{t.actions.handoverHelp}</p>
                      <div className="pl-row">
                        <Button type="submit" variant="primary">
                          {t.actions.handover}
                        </Button>
                      </div>
                    </form>
                  </details>
                ) : null}
                {a.actions.includes("record_outcome") &&
                a.type === "Intake Handover" &&
                receiptHref ? (
                  <a className="pl-link" href={receiptHref}>
                    {t.actions.receiptLink}
                  </a>
                ) : null}
                {a.actions.includes("no_show") ? (
                  <details>
                    <summary>{t.actions.noShow}</summary>
                    <form className="pl-form" action={noShowAction}>
                      <Hidden id={a.id} returnTo={returnTo} />
                      <label className="pl-label" htmlFor={`absent-${a.id}`}>
                        {t.actions.noShowAbsent}
                      </label>
                      <select
                        className="pl-input"
                        id={`absent-${a.id}`}
                        name="absent"
                        defaultValue=""
                      >
                        <option value="">{t.actions.noShowUnknown}</option>
                        <option value="User">{t.absent.User}</option>
                        <option value="Staff">{t.absent.Staff}</option>
                      </select>
                      <div className="pl-row">
                        <Button type="submit">{t.actions.noShow}</Button>
                      </div>
                    </form>
                  </details>
                ) : null}
                {a.actions.includes("cancel") ? (
                  <details>
                    <summary>{t.actions.cancel}</summary>
                    <form className="pl-form" action={cancelAction}>
                      <Hidden id={a.id} returnTo={returnTo} />
                      <label className="pl-label" htmlFor={`cancel-${a.id}`}>
                        {t.actions.cancelReason}
                      </label>
                      <textarea
                        className="pl-input pl-textarea"
                        id={`cancel-${a.id}`}
                        name="reason"
                        rows={2}
                        maxLength={500}
                      />
                      <div className="pl-row">
                        <Button type="submit">{t.actions.confirmCancel}</Button>
                      </div>
                    </form>
                  </details>
                ) : null}
              </div>

              {a.history.length > 0 ? (
                <details style={{ marginTop: 12 }}>
                  <summary>{t.history}</summary>
                  <ol className="history-list">
                    {a.history.map((h, i) => (
                      <li key={i}>
                        <strong>
                          {eventLabel[h.eventType] ?? h.eventType}
                        </strong>
                        {h.reason ? <span> — {h.reason}</span> : null}
                        <span className="notification-time">
                          {" "}
                          {formatDateTime(h.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ol>
                </details>
              ) : null}
            </Tile>
          </li>
        ))}
      </ul>

      <h3 style={{ fontSize: 20, margin: "20px 0 8px" }}>{t.propose.title}</h3>
      <ProposeForm
        kind={kind}
        requestId={requestId}
        returnTo={returnTo}
        types={offered}
        zone={zoneText}
      />
    </Tile>
  );
}
