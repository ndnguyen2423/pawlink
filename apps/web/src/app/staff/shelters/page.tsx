import { redirect } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { managedShelters } from "../../../modules/shelter/application/profiles";
import { requireActor } from "../../_auth/session";
import { AuthShell } from "../../_components/auth-shell";
import { profiles } from "../../_composition/shelter";
import "../../shelters/shelter.css";

export const metadata = { title: "Quản lý trạm | PawLink" };

export default async function SheltersPage() {
  const actor = await requireActor("/staff/shelters");
  if (actor.role !== "Staff") redirect("/me/requests");
  const items = await managedShelters(profiles(), actor);
  if (!items.length) redirect("/staff/no-access");
  if (items.length === 1) redirect(`/staff/shelters/${items[0]!.id}`);
  return (
    <AuthShell>
      <Page>
        <section className="shelter-page public-head">
          <h1>Chọn trạm quản lý</h1>
          <div className="pl-stack-lg">
            {items.map((s) => (
              <Button key={s.id} href={`/staff/shelters/${s.id}`}>
                {s.name}
              </Button>
            ))}
          </div>
        </section>
      </Page>
    </AuthShell>
  );
}
