import { redirect } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { intakeCopy } from "../../../modules/appointment/ui/copy";
import { listIntake } from "../../../modules/intake/application/use-cases";
import { requireActor } from "../../_auth/session";
import { AuthShell } from "../../_components/auth-shell";
import { IntakeList, SimulatedNotice } from "../../_components/intake-views";
import { intakeDeps } from "../../_composition/intake";

export const dynamic = "force-dynamic";
export const metadata = { title: `${intakeCopy.list.title} | PawLink` };

/** The signed-in User's own intake requests, with the way to send a new one. */
export default async function MyIntakePage() {
  const actor = await requireActor("/me/intake");
  if (actor.role === "Staff") redirect("/staff/intake");
  const items = await listIntake(intakeDeps(), actor);
  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="intake-title">
          <h1 id="intake-title">{intakeCopy.list.title}</h1>
          <p className="lead">{intakeCopy.list.lead}</p>
          <p style={{ marginTop: 16 }}>
            <Button href="/me/intake/new" variant="primary">
              {intakeCopy.list.create}
            </Button>
          </p>
          {items.some((i) => i.simulated) ? <SimulatedNotice /> : null}
        </section>
        <IntakeList
          items={items}
          hrefBase="/me/intake"
          empty={intakeCopy.list.empty}
        />
      </Page>
    </AuthShell>
  );
}
