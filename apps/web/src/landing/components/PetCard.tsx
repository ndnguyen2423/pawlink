import Image from "next/image";
import { copy } from "../content/copy";
import { sexLabel } from "../content/labels";
import type { IllustrativePet } from "../content/types";

type PetCardProps = {
  pet: IllustrativePet;
  onMeet: (pet: IllustrativePet, trigger: HTMLButtonElement) => void;
};

/** One illustrative pet. No save, favorite, share, status, or applicant data. */
export function PetCard({ pet, onMeet }: PetCardProps) {
  return (
    <article className="pet-card" data-species={pet.species} data-reveal>
      <div className={`pet-photo backdrop-${pet.backdrop}`}>
        <Image
          src={pet.portrait.src}
          alt={pet.portrait.alt}
          width={pet.portrait.width}
          height={pet.portrait.height}
          sizes="(min-width: 1024px) 280px, 45vw"
        />
        <span className="badge">{pet.traits[0]}</span>
      </div>
      <div className="pet-body">
        <div className="pet-title">
          <h3>{pet.name}</h3>
          <span className="pet-sex">{sexLabel[pet.sex]}</span>
        </div>
        <p className="pet-meta">
          {pet.ageLabel} · {pet.breed}
        </p>
        <div className="pet-bottom">
          <span>{pet.area}</span>
          <button
            type="button"
            className="pet-meet"
            aria-label={copy.pets.meet(pet.name)}
            onClick={(event) => onMeet(pet, event.currentTarget)}
          >
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </article>
  );
}
