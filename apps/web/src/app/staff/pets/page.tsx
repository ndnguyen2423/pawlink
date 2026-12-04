import { redirect } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import { staffCopy } from "../../../modules/adoption/ui/staff-copy";
import { listShelterPets } from "../../../modules/pet/application/shelter-pets";
import { PgShelterPetReader } from "../../../modules/pet/infrastructure/pg-pet-availability";
import { getPool } from "../../../shared/db/pool";
import { requireActor } from "../../_auth/session";
import { AuthShell } from "../../_components/auth-shell";
import { setAvailabilityAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: `${staffCopy.pets.title} | PawLink` };

/** Interim staff control for D2-A: set a pet of the Staff's shelter to Not Ready, or back to Available. */
export default async function StaffPetsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const actor = await requireActor("/staff/pets");
  if (actor.role !== "Staff") redirect("/me/requests");
  if (actor.shelterIds.length === 0) redirect("/staff/no-access");
  const { notice } = await searchParams;
  const result = await listShelterPets(
    new PgShelterPetReader(getPool()),
    actor,
  );
  const pets = result.kind === "ok" ? result.pets : [];
  const t = staffCopy.pets;

  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="pets-title">
          <p className="eyebrow">{t.interim}</p>
          <h1 id="pets-title">{t.title}</h1>
          <p className="lead">{t.lead}</p>
          {notice === "saved" ? (
            <p className="pl-message" role="status">
              {t.saved}
            </p>
          ) : null}
          {notice === "failed" ? (
            <p className="pl-message pl-message--error" role="alert">
              {t.failed}
            </p>
          ) : null}
        </section>
        {pets.length === 0 ? (
          <StateTile
            role="status"
            title={t.empty}
            actions={
              <Button href="/staff/applications" variant="primary">
                {staffCopy.pool.title}
              </Button>
            }
          >
            {t.lead}
          </StateTile>
        ) : (
          <ul className="notification-list">
            {pets.map((pet) => (
              <li key={pet.id}>
                <Tile>
                  <h2 style={{ fontSize: 22 }}>{pet.name}</h2>
                  <p style={{ margin: "6px 0" }}>
                    <Tag>{t.availabilityLabels[pet.availability]}</Tag>
                  </p>
                  {pet.availability === "On Hold" ? (
                    <p>{t.warnOnHold}</p>
                  ) : null}
                  {pet.availability === "Adopted" ? null : (
                    <form
                      action={setAvailabilityAction}
                      className="pl-row"
                      style={{ marginTop: 12 }}
                    >
                      <input type="hidden" name="petId" value={pet.id} />
                      <input
                        type="hidden"
                        name="target"
                        value={
                          pet.availability === "Not Ready"
                            ? "Available"
                            : "Not Ready"
                        }
                      />
                      <Button type="submit">
                        {pet.availability === "Not Ready"
                          ? t.setAvailable
                          : t.setNotReady}
                      </Button>
                    </form>
                  )}
                </Tile>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </AuthShell>
  );
}
