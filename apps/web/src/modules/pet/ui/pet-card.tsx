import Image from "next/image";
import { Tag } from "@repo/ui/tag";
import type { PublicPetSummary } from "../domain/public-pet";
import {
  ageLabel,
  labelOrUnknown,
  petCopy,
  sizeLabel,
  speciesLabel,
} from "./labels";

const BACKDROPS = ["cream", "pink", "lavender", "mint"] as const;

/** Stable pastel backdrop per pet (presentation only). */
function backdropFor(id: string): (typeof BACKDROPS)[number] {
  const last = id.charCodeAt(id.length - 1);
  return BACKDROPS[last % BACKDROPS.length] ?? "cream";
}

/** Catalogue card: public listing facts only. The whole card opens the detail. */
export function PetCard({ pet }: { pet: PublicPetSummary }) {
  const backdrop = `backdrop-${backdropFor(pet.id)}`;
  return (
    <li className="pet-card">
      {pet.photo ? (
        <div className={`pet-photo ${backdrop}`}>
          <Image
            src={pet.photo.url}
            unoptimized={pet.photo.url.startsWith("/api/pet-photos/")}
            alt={pet.photo.altText}
            width={640}
            height={640}
            sizes="(min-width: 1024px) 280px, 45vw"
          />
          <span className="badge">{speciesLabel[pet.species]}</span>
        </div>
      ) : (
        <div
          className={`pet-photo pet-photo-empty ${backdrop}`}
          role="img"
          aria-label={petCopy.card.noPhotoLabel}
        >
          {petCopy.card.noPhoto}
        </div>
      )}
      <div className="pet-body">
        <div className="pet-title">
          <h3>
            <a href={`/pets/${pet.id}`}>{pet.name}</a>
          </h3>
        </div>
        <ul className="pet-tags" aria-label={petCopy.card.facts(pet.name)}>
          <li>
            <Tag unknown={pet.ageGroup === null}>
              {petCopy.card.age}: {labelOrUnknown(pet.ageGroup, ageLabel)}
            </Tag>
          </li>
          <li>
            <Tag unknown={pet.size === null}>
              {petCopy.card.size}: {labelOrUnknown(pet.size, sizeLabel)}
            </Tag>
          </li>
        </ul>
        <div className="pet-bottom">
          <span>{pet.shelterName}</span>
          <span className="pet-meet" aria-hidden="true">
            ↗
          </span>
        </div>
      </div>
    </li>
  );
}
