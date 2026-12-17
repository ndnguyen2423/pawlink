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
import {
  availableDecisions,
  canReceive,
} from "../../../../modules/intake/domain/status";
import { viewIntake } from "../../../../modules/intake/application/use-cases";
import { requireActor } from "../../../_auth/session";
import { AppointmentPanel } from "../../../_components/appointment-panel";
import { AuthShell } from "../../../_components/auth-shell";
import { DecisionForm } from "../../../_components/intake-decisions";
import {
  IntakeFacts,
  IntakeHistory,
  IntakeQuestions,
  SimulatedNotice,
} from "../../../_components/intake-views";
import { appointmentDeps } from "../../../_composition/appointment";
import { intakeDeps } from "../../../_composition/intake";
import { receiveAction } from "../../../intake/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tiếp nhận | PawLink" };

/** Staff of the request's shelter only; every other case gives the same not-found page. */
export default async function StaffIntakeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const { notice } = await searchParams;
  const actor = await requireActor(`/staff/intake/${id}`);
  const result = await viewIntake(intakeDeps(), actor, id);
  if (result.kind !== "ok" || actor.role !== "Staff") notFound();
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
    notice === "received"
      ? t.receive.done
      : notice === "repeated"
        ? t.receive.repeated
        : notice && notice in t.decide.done
          ? t.decide.done[notice]
          : notice && notice in t.conflicts
            ? t.conflicts[notice]
            : null;
  const decisions = availableDecisions(intake.status);
  const apptNotice = intakeNotice ? null : (notice ?? null);

  return (
    <AuthShell>
      <Page>
        <a className="detail-back" href="/staff/intake">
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
          {decisions.length > 0 ? (
            <Tile color="butter" as="section" aria-labelledby="decide-title">
              <h2 id="decide-title" style={{ fontSize: 24 }}>
                {t.decide.title}
              </h2>
              <DecisionForm intakeId={intake.id} decisions={decisions} />
            </Tile>
          ) : null}
          <IntakeHistory intake={intake} />
          {intake.petId ? (
            <Tile as="section" color="butter">
              <p>{t.detail.petRecord}</p>
              <p style={{ marginTop: 8 }}>
                <a className="pl-link" href={`/staff/pets/${intake.petId}`}>
                  {t.detail.openPet}
                </a>
              </p>
            </Tile>
          ) : null}
          {canReceive(intake.status) ? (
            <Tile color="lavender" as="section" aria-labelledby="receive-title">
              <h2 id="receive-title" style={{ fontSize: 24 }}>
                {t.receive.title}
              </h2>
              <details style={{ marginTop: 12 }}>
                <summary>{t.receive.title}</summary>
                <form className="pl-form" action={receiveAction}>
                  <input type="hidden" name="intakeId" value={intake.id} />
                  <p>{t.receive.help}</p>
                  <div className="pl-row">
                    <Button type="submit" variant="primary">
                      {t.receive.submit}
                    </Button>
                  </div>
                </form>
              </details>
            </Tile>
          ) : null}
          <AppointmentPanel
            items={appointments}
            offered={offered}
            kind="intake"
            requestId={intake.id}
            returnTo={`/staff/intake/${intake.id}`}
            zone={intake.timezone}
            notice={apptNotice}
            receiptHref="#receive-title"
          />
        </div>
      </Page>
    </AuthShell>
  );
}
