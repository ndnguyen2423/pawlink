import { notFound } from "next/navigation";
import { Button } from "@repo/ui/button";
import { FormMessage } from "@repo/ui/form";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { Tile } from "@repo/ui/tile";
import { adoptionCopy } from "../../../modules/adoption/ui/labels";
import { getPublicPet } from "../../../modules/pet/application/use-cases";
import { publicPetReader } from "../../../modules/pet/infrastructure";
import { requireActor } from "../../_auth/session";
import { AuthShell } from "../../_components/auth-shell";
import { adoptionDeps } from "../../_composition/adoption";
import { ApplicationForm } from "./application-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nộp hồ sơ nhận nuôi | PawLink" };

/**
 * UC08 entry. Eligibility is checked again on load (UC05-A3) and the write
 * checks it once more; a guest is sent to sign in and returns here.
 */
export default async function NewApplicationPage({
  searchParams,
}: {
  searchParams: Promise<{ petId?: string | string[]; policy?: string }>;
}) {
  const params = await searchParams;
  const petId = Array.isArray(params.petId) ? params.petId[0] : params.petId;
  const actor = await requireActor(
    `/applications/new?petId=${encodeURIComponent(petId ?? "")}`,
  );

  const result = await getPublicPet(publicPetReader(), petId ?? "");
  if (result.kind === "not_found") notFound();
  const pet = result.pet;
  const t = adoptionCopy.form;

  if (actor.role !== "User") {
    return (
      <AuthShell>
        <Page>
          <div className="public-section" style={{ marginTop: 40 }}>
            <StateTile
              tone="butter"
              title={t.title(pet.name)}
              actions={
                <Button href={`/pets/${pet.id}`}>
                  {adoptionCopy.detail.back.replace("← ", "")}
                </Button>
              }
            >
              {t.staffBlocked}
            </StateTile>
          </div>
        </Page>
      </AuthShell>
    );
  }

  const deps = adoptionDeps();
  const policy = await deps.policies.currentOf(pet.shelter.id);
  const mine = await deps.reader.listForUser(actor.userId);
  const existing = mine.find(
    (a) =>
      a.petId === pet.id &&
      !["Rejected", "Withdrawn", "Closed", "Completed"].includes(a.status),
  );

  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="apply-title">
          <h1 id="apply-title">{t.title(pet.name)}</h1>
          <p className="lead">{t.lead}</p>
        </section>
        {existing ? (
          <StateTile
            tone="butter"
            title={t.duplicate}
            actions={
              <Button href={`/me/requests/${existing.id}`} variant="primary">
                {t.seeExisting}
              </Button>
            }
          >
            {pet.name}
          </StateTile>
        ) : !policy ? (
          <StateTile
            tone="pink"
            role="alert"
            title={t.failed}
            actions={
              <Button href={`/pets/${pet.id}`}>
                {adoptionCopy.detail.back.replace("← ", "")}
              </Button>
            }
          >
            Trạm chưa công bố chính sách nhận nuôi.
          </StateTile>
        ) : (
          <div className="pl-stack-lg">
            {params.policy === "updated" ? (
              <FormMessage>{t.policyChanged}</FormMessage>
            ) : null}
            <Tile color="lavender" as="section" aria-labelledby="policy-title">
              <h2 id="policy-title" style={{ fontSize: 24 }}>
                {t.policyTitle}{" "}
                <span className="pl-tag">v{policy.version}</span>
              </h2>
              <p style={{ marginTop: 12, whiteSpace: "pre-line" }}>
                {policy.content}
              </p>
            </Tile>
            <Tile color="cream">
              <ApplicationForm
                key={policy.versionId}
                petId={pet.id}
                policyVersionId={policy.versionId}
              />
            </Tile>
          </div>
        )}
      </Page>
    </AuthShell>
  );
}
