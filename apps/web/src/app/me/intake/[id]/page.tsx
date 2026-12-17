import { notFound } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import { listAppointments } from "../../../../modules/appointment/application/queries";
import {
  offeredTypes,
  type EligibilityRequest,
} from "../../../../modules/appointment/domain/appointment";
import { intakeCopy } from "../../../../modules/appointment/ui/copy";
import { canWithdraw } from "../../../../modules/intake/domain/status";
import { viewIntake } from "../../../../modules/intake/application/use-cases";
import { requireActor } from "../../../_auth/session";
import { AppointmentPanel } from "../../../_components/appointment-panel";
import { AuthShell } from "../../../_components/auth-shell";
import { SupplyForm } from "../../../_components/intake-decisions";
import {
  IntakeFacts,
  IntakeHistory,
  IntakeQuestions,
  SimulatedNotice,
} from "../../../_components/intake-views";
import { appointmentDeps } from "../../../_composition/appointment";
import { intakeDeps } from "../../../_composition/intake";
import { withdrawIntakeAction } from "../../../intake/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Yêu cầu tiếp nhận | PawLink" };

/** A missing record, someone else's record and a malformed id all give the same not-found page. */
export default async function MyIntakeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const { notice } = await searchParams;
  const actor = await requireActor(`/me/intake/${id}`);
  const result = await viewIntake(intakeDeps(), actor, id);
  if (result.kind !== "ok" || actor.role !== "User") notFound();
  const intake = result.intake;
  const t = intakeCopy;
  const request: EligibilityRequest = {
    kind: "intake",
    status: intake.status,
  };
  const appointments = await listAppointments(
    appointmentDeps(),
    actor,
    intake.id,
    intake.timezone,
    request,
  );
  const offered = offeredTypes(request, appointments);
  const intakeNotice =
    notice === "withdrawn"
      ? t.withdraw.done
      : notice === "submitted"
        ? t.form.submitted
        : notice === "supplied"
          ? t.supply.done
          : notice && notice in t.conflicts
            ? t.conflicts[notice]
            : null;
  const apptNotice = intakeNotice ? null : (notice ?? null);
  const openQuestion = intake.questions.find((q) => !q.answeredAt) ?? null;

  return (
    <AuthShell>
      <Page>
        <a className="detail-back" href="/me/intake">
          {t.detail.back}
        </a>
        <section className="public-head" aria-labelledby="intake-title">
          <h1 id="intake-title">{intake.animalName}</h1>
          <p style={{ marginTop: 12 }}>
            <Tag>{t.status[intake.status]}</Tag>{" "}
            <Tag>{t.kind[intake.kind]}</Tag>
          </p>
          {intake.simulated ? <SimulatedNotice /> : null}
          {intakeNotice ? (
            <p className="pl-message" role="status">
              {intakeNotice}
            </p>
          ) : null}
        </section>
        <div className="pl-stack-lg">
          <IntakeFacts intake={intake} />
          <IntakeQuestions intake={intake} />
          {intake.status === "Needs Information" && openQuestion ? (
            <Tile color="butter" as="section" aria-labelledby="supply-title">
              <h2 id="supply-title" style={{ fontSize: 24 }}>
                {t.supply.title}
              </h2>
              <SupplyForm intakeId={intake.id} questionId={openQuestion.id} />
            </Tile>
          ) : null}
          <IntakeHistory intake={intake} />
          <AppointmentPanel
            items={appointments}
            offered={offered}
            kind="intake"
            requestId={intake.id}
            returnTo={`/me/intake/${intake.id}`}
            zone={intake.timezone}
            notice={apptNotice}
          />
          {canWithdraw(intake.status) ? (
            <Tile color="pink" as="section" aria-labelledby="withdraw-title">
              <h2 id="withdraw-title" style={{ fontSize: 24 }}>
                {t.withdraw.title}
              </h2>
              <details style={{ marginTop: 12 }}>
                <summary>{t.withdraw.title}</summary>
                <form className="pl-form" action={withdrawIntakeAction}>
                  <input type="hidden" name="intakeId" value={intake.id} />
                  <p>{t.withdraw.help}</p>
                  <label className="pl-label" htmlFor="withdraw-reason">
                    {t.withdraw.reason}
                  </label>
                  <textarea
                    className="pl-input pl-textarea"
                    id="withdraw-reason"
                    name="reason"
                    rows={2}
                    maxLength={500}
                  />
                  <div className="pl-row">
                    <Button type="submit">{t.withdraw.submit}</Button>
                  </div>
                </form>
              </details>
            </Tile>
          ) : null}
        </div>
      </Page>
    </AuthShell>
  );
}
