import { redirect } from "next/navigation";
import { Page } from "@repo/ui/shell";
import { intakeCopy } from "../../../modules/appointment/ui/copy";
import { listIntake } from "../../../modules/intake/application/use-cases";
import { requireActor } from "../../_auth/session";
import { AuthShell } from "../../_components/auth-shell";
import { IntakeList, SimulatedNotice } from "../../_components/intake-views";
import { intakeDeps } from "../../_composition/intake";

export const dynamic = "force-dynamic";
export const metadata = { title: `${intakeCopy.list.title} | PawLink` };

/** Intake requests of the Staff member's own shelters only. */
export default async function StaffIntakePage() {
  const actor = await requireActor("/staff/intake");
  if (actor.role !== "Staff") redirect("/me/intake");
  const items = await listIntake(intakeDeps(), actor);
  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="intake-title">
          <h1 id="intake-title">{intakeCopy.list.title}</h1>
          <p className="lead">{intakeCopy.list.staffLead}</p>
          {items.some((i) => i.simulated) ? <SimulatedNotice /> : null}
        </section>
        <IntakeList
          items={items}
          hrefBase="/staff/intake"
          empty={intakeCopy.list.staffEmpty}
        />
      </Page>
    </AuthShell>
  );
}
