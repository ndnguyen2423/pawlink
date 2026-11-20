import { notFound } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { getPublicPet } from "../../../modules/pet/application/use-cases";
import { publicPetReader } from "../../../modules/pet/infrastructure";
import { petCopy } from "../../../modules/pet/ui/labels";
import { PublicShell } from "../../_components/public-chrome";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nộp hồ sơ | PawLink" };

// Placeholder owned by the adoption feature (UC08). It re-checks eligibility on
// entry, as UC05-A3 requires after a guest signs in.
export default async function ApplicationPlaceholder({
  searchParams,
}: {
  searchParams: Promise<{ petId?: string | string[] }>;
}) {
  const { petId } = await searchParams;
  const id = Array.isArray(petId) ? petId[0] : petId;
  const result = await getPublicPet(publicPetReader(), id ?? "");
  if (result.kind === "not_found") notFound();
  const t = petCopy.application;

  return (
    <PublicShell>
      <Page>
        <div className="public-section" style={{ marginTop: 40 }}>
          <StateTile
            tone="butter"
            title={t.title(result.pet.name)}
            actions={
              <Button href={`/pets/${result.pet.id}`}>
                {t.back(result.pet.name)}
              </Button>
            }
          >
            {t.body}
          </StateTile>
        </div>
      </Page>
    </PublicShell>
  );
}
