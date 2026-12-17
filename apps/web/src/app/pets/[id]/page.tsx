import {
  hasShelterPages,
  shelterDestination,
} from "../../_components/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import { getActor } from "../../_auth/session";
import { getPublicPet } from "../../../modules/pet/application/use-cases";
import { publicPetReader } from "../../../modules/pet/infrastructure";
import {
  ageLabel,
  labelOrUnknown,
  orUnknown,
  petCopy,
  sexLabel,
  sizeLabel,
  speciesLabel,
  UNKNOWN,
} from "../../../modules/pet/ui/labels";
import { AuthShell } from "../../_components/auth-shell";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

// Static on purpose: a per-pet title would need a second gated query per request
// and could differ between available and unavailable pets.
export const metadata: Metadata = {
  title: `${petCopy.detail.title} | PawLink`,
};

export default async function PetDetailPage({ params }: Props) {
  const { id } = await params;
  // A thrown read failure goes to error.tsx; it is never reported as "unavailable".
  const result = await getPublicPet(publicPetReader(), id);
  if (result.kind === "not_found") notFound();
  const pet = result.pet;
  const actor = await getActor();
  const t = petCopy.detail;

  return (
    <AuthShell>
      <Page>
        <a className="detail-back" href="/discover">
          {t.back}
        </a>
        <div className="detail-grid">
          <section aria-labelledby="gallery-title">
            <h2 id="gallery-title" className="sr-only">
              {t.photos(pet.name)}
            </h2>
            <div className="detail-photos">
              {pet.photos.length === 0 ? (
                <div
                  className="pet-profile-photo pet-photo-empty backdrop-pink"
                  role="img"
                  aria-label={petCopy.card.noPhotoLabel}
                >
                  {petCopy.card.noPhoto}
                </div>
              ) : (
                pet.photos.map((photo, index) => (
                  <div
                    key={photo.url}
                    className={`pet-profile-photo backdrop-${index % 2 === 0 ? "lavender" : "pink"}`}
                  >
                    <Image
                      src={photo.url}
                      unoptimized={photo.url.startsWith("/api/pet-photos/")}
                      alt={photo.altText}
                      width={800}
                      height={800}
                      sizes="(min-width: 900px) 45vw, 100vw"
                      priority={index === 0}
                    />
                  </div>
                ))
              )}
            </div>
          </section>

          <div className="pl-stack-lg">
            <Tile as="article" aria-labelledby="pet-title">
              <p className="eyebrow">{speciesLabel[pet.species]}</p>
              <h1 id="pet-title" className="detail-title">
                {pet.name}
              </h1>
              <dl className="pet-facts" style={{ marginTop: 20 }}>
                <div>
                  <dt>{t.facts.species}</dt>
                  <dd>{speciesLabel[pet.species]}</dd>
                </div>
                <div>
                  <dt>{t.facts.breed}</dt>
                  <dd>{orUnknown(pet.breed)}</dd>
                </div>
                <div>
                  <dt>{t.facts.sex}</dt>
                  <dd>{labelOrUnknown(pet.sex, sexLabel)}</dd>
                </div>
                <div>
                  <dt>{t.facts.age}</dt>
                  <dd>{labelOrUnknown(pet.ageGroup, ageLabel)}</dd>
                </div>
                <div>
                  <dt>{t.facts.size}</dt>
                  <dd>{labelOrUnknown(pet.size, sizeLabel)}</dd>
                </div>
              </dl>
              {actor?.role === "Staff" ? null : (
                <div style={{ marginTop: 24 }}>
                  <Button
                    href={
                      actor
                        ? `/applications/new?petId=${pet.id}`
                        : `/sign-in?next=${encodeURIComponent(`/applications/new?petId=${pet.id}`)}`
                    }
                    variant="primary"
                  >
                    {t.apply(pet.name)} <span aria-hidden="true">↗</span>
                  </Button>
                </div>
              )}
            </Tile>

            <Tile as="section" color="mint" aria-labelledby="about-title">
              <h2 id="about-title" style={{ fontSize: 26 }}>
                {t.about(pet.name)}
              </h2>
              <p style={{ marginTop: 12 }}>
                {pet.description
                  ? pet.description
                  : `${t.description}: ${UNKNOWN}`}
              </p>
              {pet.traits.length > 0 ? (
                <ul
                  className="pet-tags"
                  aria-label={t.traitsLabel}
                  style={{ marginTop: 16 }}
                >
                  {pet.traits.map((trait) => (
                    <li key={trait}>
                      <Tag>{trait}</Tag>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ marginTop: 16 }}>
                  <Tag unknown>
                    {t.traits}: {UNKNOWN}
                  </Tag>
                </p>
              )}
            </Tile>

            <Tile as="section" color="lavender" aria-labelledby="shelter-title">
              <h2 id="shelter-title" style={{ fontSize: 26 }}>
                {t.shelter}
              </h2>
              <p style={{ marginTop: 8, fontWeight: 800 }}>
                {pet.shelter.name}
              </p>
              <ul className="detail-links">
                <li>
                  <a
                    href={
                      hasShelterPages
                        ? `/shelters/${pet.shelter.id}`
                        : shelterDestination(pet.shelter.id, "contact")
                    }
                  >
                    {hasShelterPages ? t.shelterProfile : "Thông tin liên hệ"}
                  </a>
                </li>

                <li>
                  <a href={shelterDestination(pet.shelter.id, "adoption")}>
                    {t.policies}
                  </a>
                </li>
              </ul>
            </Tile>
          </div>
        </div>
      </Page>
    </AuthShell>
  );
}
