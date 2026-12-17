import { notFound, redirect } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import { getApplicationForStaff } from "../../../../modules/adoption/application/staff-queries";
import {
  eventLabel,
  housingLabel,
  statusHelp,
  statusLabel,
  adoptionCopy,
} from "../../../../modules/adoption/ui/labels";
import { staffCopy } from "../../../../modules/adoption/ui/staff-copy";
import { isSuperseded } from "../../../../modules/adoption/domain/information-request";
import { requireActor } from "../../../_auth/session";
import { AuthShell } from "../../../_components/auth-shell";
import { formatDateTime } from "../../../_components/format";
import { adoptionDeps } from "../../../_composition/adoption";
import {
  approveForVisitAction,
  closeAction,
  rejectAction,
  requestInformationAction,
  startReviewAction,
} from "../actions";
import { AppointmentPanel } from "../../../_components/appointment-panel";
import { appointmentDeps } from "../../../_composition/appointment";
import { listAppointments } from "../../../../modules/appointment/application/queries";
import {
  offeredTypes,
  type EligibilityRequest,
} from "../../../../modules/appointment/domain/appointment";
import { appointmentCopy } from "../../../../modules/appointment/ui/copy";
import { ConclusionForm } from "../conclusion-form";
import { DecisionForm } from "../reason-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hồ sơ nhận nuôi | PawLink" };

/** A missing record, another shelter's record, and a malformed id all give the same not-found page. */
export default async function StaffApplicationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const { notice } = await searchParams;
  const actor = await requireActor(`/staff/applications/${id}`);
  if (actor.role !== "Staff") redirect("/me/requests");
  const result = await getApplicationForStaff(adoptionDeps(), actor, id);
  if (result.kind !== "ok") notFound();
  const app = result.application;
  const t = staffCopy.detail;
  const d = staffCopy.decision;
  const has = (x: (typeof app.decisions)[number]) => app.decisions.includes(x);
  const c = staffCopy.conclusion;
  const apptDeps = appointmentDeps();
  const zone =
    (await apptDeps.shelters.profile(app.shelterId))?.timezone ??
    "Asia/Ho_Chi_Minh";
  const request: EligibilityRequest = {
    kind: "adoption",
    facts: {
      status: app.status,
      hasSuitableDecision:
        app.status === "Approved for Handover" ||
        app.conclusion?.result === "Suitable",
      furtherReviewUnresolved: app.openFurtherReview !== null,
    },
  };
  const appointments = await listAppointments(
    apptDeps,
    actor,
    app.id,
    zone,
    request,
  );
  const offered = offeredTypes(request, appointments);
  const apptNotice =
    notice &&
    (notice in appointmentCopy.notices || notice in appointmentCopy.reasons)
      ? notice
      : null;
  const noticeText = apptNotice
    ? null
    : notice === "concluded"
      ? c.saved
      : notice && notice in c.conflicts
        ? c.conflicts[notice as keyof typeof c.conflicts]
        : notice && notice in t.notices
          ? t.notices[notice as keyof typeof t.notices]
          : null;

  return (
    <AuthShell>
      <Page>
        <a className="detail-back" href="/staff/applications">
          {t.back}
        </a>
        <section className="public-head" aria-labelledby="app-title">
          <h1 id="app-title">{app.petName}</h1>
          <p style={{ marginTop: 12 }}>
            <Tag>{statusLabel[app.status]}</Tag>
          </p>
          <p className="lead">{statusHelp[app.status]}</p>
          {noticeText ? (
            <p className="pl-message" role="status">
              {noticeText}
            </p>
          ) : null}
          {app.statusReason &&
          (app.status === "Rejected" || app.status === "Closed") ? (
            <p style={{ marginTop: 8 }}>
              <strong>{adoptionCopy.detail.reason}:</strong> {app.statusReason}
            </p>
          ) : null}
        </section>

        <div className="pl-stack-lg">
          <Tile color="butter" as="section" aria-labelledby="decisions-title">
            <h2 id="decisions-title" style={{ fontSize: 24 }}>
              {t.decisions}
            </h2>
            {app.decisions.length === 0 ? (
              <p style={{ marginTop: 12 }}>{t.noDecisions}</p>
            ) : null}
            {app.status === "Under Review" && !app.petOpen ? (
              <p style={{ marginTop: 12 }}>{t.petClosed}</p>
            ) : null}
            <div className="pl-stack-lg" style={{ marginTop: 16 }}>
              {has("start_review") ? (
                <form action={startReviewAction}>
                  <input type="hidden" name="applicationId" value={app.id} />
                  <Button type="submit" variant="primary">
                    {d.labels.start_review}
                  </Button>
                </form>
              ) : null}
              {has("approve_for_visit") ? (
                <form action={approveForVisitAction} className="pl-form">
                  <input type="hidden" name="applicationId" value={app.id} />
                  <p>{d.approveHelp}</p>
                  <div className="pl-row">
                    <Button type="submit" variant="primary">
                      {d.labels.approve_for_visit}
                    </Button>
                  </div>
                </form>
              ) : null}
              {has("request_information") ? (
                <DecisionForm
                  action={requestInformationAction}
                  applicationId={app.id}
                  name="question"
                  label={d.questionLabel}
                  submit={d.labels.request_information}
                />
              ) : null}
              {has("reject") ? (
                <DecisionForm
                  action={rejectAction}
                  applicationId={app.id}
                  name="reason"
                  label={d.reasonLabel}
                  submit={d.labels.reject}
                />
              ) : null}
              {has("close") ? (
                <DecisionForm
                  action={closeAction}
                  applicationId={app.id}
                  name="reason"
                  label={d.reasonLabel}
                  submit={d.labels.close}
                />
              ) : null}
            </div>
          </Tile>

          {app.status === "Approved for Visit" ||
          app.status === "Approved for Handover" ||
          appointments.length > 0 ? (
            <AppointmentPanel
              items={appointments}
              offered={offered}
              kind="adoption"
              requestId={app.id}
              returnTo={`/staff/applications/${app.id}`}
              zone={zone}
              notice={apptNotice}
            />
          ) : null}

          {app.openFurtherReview ? (
            <Tile
              color="lavender"
              as="section"
              aria-labelledby="conclusion-title"
            >
              <h2 id="conclusion-title" style={{ fontSize: 24 }}>
                {c.title}
              </h2>
              <p style={{ margin: "12px 0 20px" }}>{c.lead}</p>
              <ConclusionForm
                applicationId={app.id}
                visitAppointmentId={app.openFurtherReview.appointmentId}
              />
            </Tile>
          ) : null}

          {app.visitOutcomes.length > 0 || app.conclusion ? (
            <Tile as="section" color="mint" aria-labelledby="outcomes-title">
              <h2 id="outcomes-title" style={{ fontSize: 24 }}>
                {c.outcomes}
              </h2>
              <ul className="history-list">
                {app.visitOutcomes.map((o) => (
                  <li key={o.appointmentId}>
                    <strong>{c.outcomeLabels[o.outcome]}</strong>
                    {o.reason ? <span> — {o.reason}</span> : null}
                    <span className="notification-time">
                      {" "}
                      {formatDateTime(o.decidedAt)}
                    </span>
                  </li>
                ))}
                {app.conclusion ? (
                  <li>
                    <strong>
                      {c.title}:{" "}
                      {app.conclusion.result === "Suitable"
                        ? c.suitable
                        : c.notSuitable}
                    </strong>
                    {app.conclusion.reason ? (
                      <span> — {app.conclusion.reason}</span>
                    ) : null}
                    <span className="notification-time">
                      {" "}
                      {formatDateTime(app.conclusion.decidedAt)}
                    </span>
                  </li>
                ) : null}
              </ul>
            </Tile>
          ) : null}

          <Tile as="section" aria-labelledby="applicant-title">
            <h2 id="applicant-title" style={{ fontSize: 24 }}>
              {t.applicantInfo}
            </h2>
            <dl className="pet-facts" style={{ marginTop: 16 }}>
              <div>
                <dt>{adoptionCopy.form.contactName}</dt>
                <dd>{app.contactName}</dd>
              </div>
              <div>
                <dt>{adoptionCopy.form.contactPhone}</dt>
                <dd>{app.contactPhone}</dd>
              </div>
              <div>
                <dt>{adoptionCopy.form.contactAddress}</dt>
                <dd>{app.contactAddress}</dd>
              </div>
              <div>
                <dt>{adoptionCopy.form.housingType}</dt>
                <dd>{housingLabel[app.housingType]}</dd>
              </div>
              {app.housingNotes ? (
                <div>
                  <dt>{adoptionCopy.form.housingNotes}</dt>
                  <dd>{app.housingNotes}</dd>
                </div>
              ) : null}
              <div>
                <dt>{adoptionCopy.form.experience}</dt>
                <dd>{app.experience}</dd>
              </div>
              <div>
                <dt>{adoptionCopy.form.carePlan}</dt>
                <dd>{app.carePlan}</dd>
              </div>
            </dl>
          </Tile>

          {app.informationRequests.map((q) => (
            <Tile key={q.id} as="section" color="mint">
              <h2 style={{ fontSize: 20 }}>{adoptionCopy.detail.question}</h2>
              <p style={{ margin: "8px 0", whiteSpace: "pre-line" }}>
                {q.question}
              </p>
              <p>
                {q.answer ? (
                  <>
                    <strong>{adoptionCopy.detail.yourAnswer}:</strong>{" "}
                    {q.answer}
                  </>
                ) : isSuperseded(app.informationRequests, q) ? (
                  <em>{adoptionCopy.detail.superseded}</em>
                ) : (
                  "—"
                )}
              </p>
            </Tile>
          ))}

          <Tile color="lavender" as="section" aria-labelledby="policy-title">
            <h2 id="policy-title" style={{ fontSize: 20 }}>
              {adoptionCopy.detail.policy(app.policyVersion)}
            </h2>
            <p style={{ marginTop: 8, whiteSpace: "pre-line" }}>
              {app.policySnapshot}
            </p>
            <p className="notification-time" style={{ marginTop: 8 }}>
              {formatDateTime(app.acknowledgedAt)}
            </p>
          </Tile>

          <Tile as="section" color="cream" aria-labelledby="history-title">
            <h2 id="history-title" style={{ fontSize: 24 }}>
              {adoptionCopy.detail.history}
            </h2>
            <ol className="history-list">
              {app.history.map((h, i) => (
                <li key={i}>
                  <strong>{eventLabel[h.eventType] ?? h.eventType}</strong>
                  {h.reason ? <span> — {h.reason}</span> : null}
                  <span className="notification-time">
                    {" "}
                    {formatDateTime(h.createdAt)}
                  </span>
                </li>
              ))}
            </ol>
          </Tile>
        </div>
      </Page>
    </AuthShell>
  );
}
