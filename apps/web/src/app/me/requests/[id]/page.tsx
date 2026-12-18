import { notFound } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import { getMyApplication } from "../../../../modules/adoption/application/queries";
import { isTerminal } from "../../../../modules/adoption/domain/status";
import {
  adoptionCopy,
  eventLabel,
  housingLabel,
  statusHelp,
  statusLabel,
} from "../../../../modules/adoption/ui/labels";
import { requireActor } from "../../../_auth/session";
import { AuthShell } from "../../../_components/auth-shell";
import { formatDateTime } from "../../../_components/format";
import { adoptionDeps } from "../../../_composition/adoption";
import { SupplyForm } from "./supply-form";
import {
  currentQuestion,
  isSuperseded,
} from "../../../../modules/adoption/domain/information-request";
import { AppointmentPanel } from "../../../_components/appointment-panel";
import { appointmentDeps } from "../../../_composition/appointment";
import { listAppointments } from "../../../../modules/appointment/application/queries";
import {
  offeredTypes,
  type EligibilityRequest,
} from "../../../../modules/appointment/domain/appointment";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hồ sơ nhận nuôi | PawLink" };

/** UC09 detail. A missing record, another user's record and a bad id all give the same not-found page. */
export default async function RequestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ withdrawn?: string; notice?: string }>;
}) {
  const { id } = await params;
  const { withdrawn, notice } = await searchParams;
  const actor = await requireActor(`/me/requests/${id}`);
  const result = await getMyApplication(adoptionDeps(), actor, id);
  if (result.kind !== "ok") notFound();
  const app = result.application;
  const t = adoptionCopy.detail;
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
      furtherReviewUnresolved:
        app.status === "Approved for Visit" &&
        app.visitOutcomes.some((o) => o.outcome === "FurtherReview") &&
        !app.conclusion,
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
  const awaiting = app.status === "Needs Information";
  const openQuestion = currentQuestion(app.informationRequests);

  return (
    <AuthShell>
      <Page>
        <a className="detail-back" href="/me/requests">
          {t.back}
        </a>
        <section className="public-head" aria-labelledby="request-title">
          <h1 id="request-title">{app.petName}</h1>
          <p style={{ marginTop: 12 }}>
            <Tag>{statusLabel[app.status]}</Tag>
          </p>
          <p className="lead">{statusHelp[app.status]}</p>
          {withdrawn ? (
            <p className="pl-message" role="status">
              {adoptionCopy.withdraw.done}
            </p>
          ) : null}
          {app.statusReason &&
          (app.status === "Rejected" || app.status === "Closed") ? (
            <p style={{ marginTop: 8 }}>
              <strong>{t.reason}:</strong> {app.statusReason}
            </p>
          ) : null}
          <div className="pl-row" style={{ marginTop: 16 }}>
            {app.petPublic ? (
              <Button href={`/pets/${app.petId}`}>{t.publicPet}</Button>
            ) : (
              <span>{t.petNoLongerPublic}</span>
            )}
            {!isTerminal(app.status) ? (
              <Button href={`/me/requests/${app.id}/withdraw`}>
                {t.withdraw}
              </Button>
            ) : null}
          </div>
        </section>

        <div className="pl-stack-lg">
          {awaiting && openQuestion ? (
            <Tile color="butter" as="section" aria-labelledby="question-title">
              <h2 id="question-title" style={{ fontSize: 24 }}>
                {t.question}
              </h2>
              <p style={{ margin: "12px 0 20px", whiteSpace: "pre-line" }}>
                {openQuestion.question}
              </p>
              <SupplyForm applicationId={app.id} questionId={openQuestion.id} />
            </Tile>
          ) : null}

          {app.informationRequests
            .filter(
              (q) =>
                q.answeredAt !== null ||
                isSuperseded(app.informationRequests, q),
            )
            .map((q) => (
              <Tile key={q.id} as="section" color="mint">
                <h2 style={{ fontSize: 20 }}>{t.question}</h2>
                <p style={{ margin: "8px 0", whiteSpace: "pre-line" }}>
                  {q.question}
                </p>
                <p>
                  {q.answeredAt !== null ? (
                    <>
                      <strong>{t.yourAnswer}:</strong> {q.answer}
                    </>
                  ) : (
                    <em>{t.superseded}</em>
                  )}
                </p>
              </Tile>
            ))}

          {appointments.length > 0 || offered.length > 0 ? (
            <AppointmentPanel
              items={appointments}
              offered={offered}
              kind="adoption"
              requestId={app.id}
              returnTo={`/me/requests/${app.id}`}
              zone={zone}
              notice={notice}
            />
          ) : null}

          <Tile as="section" aria-labelledby="info-title">
            <h2 id="info-title" style={{ fontSize: 24 }}>
              {t.yourInfo}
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

          <Tile color="lavender" as="section" aria-labelledby="policy-title">
            <h2 id="policy-title" style={{ fontSize: 20 }}>
              {t.policy(app.policyVersion)}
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
              {t.history}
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
