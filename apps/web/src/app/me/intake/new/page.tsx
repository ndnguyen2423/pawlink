import { redirect } from "next/navigation";
import { Page } from "@repo/ui/shell";
import { intakeCopy } from "../../../../modules/appointment/ui/copy";
import { requireActor } from "../../../_auth/session";
import { AuthShell } from "../../../_components/auth-shell";
import { intakeDeps } from "../../../_composition/intake";
import { IntakeForm } from "./intake-form";

export const dynamic = "force-dynamic";
export const metadata = { title: `${intakeCopy.form.title} | PawLink` };

/** UC12 entry. A guest signs in and returns here; Staff have their own workspace. */
export default async function NewIntakePage() {
  const actor = await requireActor("/me/intake/new");
  if (actor.role === "Staff") redirect("/staff/intake");
  const shelters = await intakeDeps().reader.listShelters();
  const t = intakeCopy.form;
  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="intake-new-title">
          <h1 id="intake-new-title">{t.title}</h1>
          <p className="lead">{t.lead}</p>
        </section>
        {shelters.length === 0 ? (
          <p>{t.noShelter}</p>
        ) : (
          <IntakeForm shelters={shelters} />
        )}
      </Page>
    </AuthShell>
  );
}
