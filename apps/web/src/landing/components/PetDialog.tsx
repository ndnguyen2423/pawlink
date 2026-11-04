"use client";

import Image from "next/image";
import { copy } from "../content/copy";
import { sexLabel, sizeLabel, speciesLabel } from "../content/labels";
import { shelters } from "../content/shelters";
import type { IllustrativePet } from "../content/types";
import { IllustrativeLabel } from "./IllustrativeLabel";
import { ModalDialog } from "./ModalDialog";

type PetDialogProps = {
  pet: IllustrativePet | null;
  onClose: () => void;
  onApply: () => void;
  returnFocusTo: () => HTMLElement | null | undefined;
};

/** Illustrative profile with the recorded details and the shelter summary. */
export function PetDialog({
  pet,
  onClose,
  onApply,
  returnFocusTo,
}: PetDialogProps) {
  const shelter = pet
    ? shelters.find((s) => s.id === pet.shelterId)
    : undefined;

  return (
    <ModalDialog
      open={pet !== null}
      onClose={onClose}
      title={pet?.name ?? copy.pets.profileFallbackTitle}
      className="pet-dialog"
      returnFocusTo={returnFocusTo}
    >
      {pet ? (
        <div className="pet-profile">
          <IllustrativeLabel>{copy.pets.illustrativeProfile}</IllustrativeLabel>
          <div className={`pet-profile-photo backdrop-${pet.backdrop}`}>
            <Image
              src={pet.portrait.src}
              alt={pet.portrait.alt}
              width={pet.portrait.width}
              height={pet.portrait.height}
              sizes="260px"
            />
          </div>
          <dl className="pet-facts">
            <div>
              <dt>{copy.pets.facts.species}</dt>
              <dd>{speciesLabel[pet.species]}</dd>
            </div>
            <div>
              <dt>{copy.pets.facts.breed}</dt>
              <dd>{pet.breed}</dd>
            </div>
            <div>
              <dt>{copy.pets.facts.age}</dt>
              <dd>{pet.ageLabel}</dd>
            </div>
            <div>
              <dt>{copy.pets.facts.size}</dt>
              <dd>{sizeLabel[pet.size]}</dd>
            </div>
            <div>
              <dt>{copy.pets.facts.sex}</dt>
              <dd>{sexLabel[pet.sex]}</dd>
            </div>
            <div>
              <dt>{copy.pets.facts.traits}</dt>
              <dd>{pet.traits.join(", ")}</dd>
            </div>
            {pet.unknownAttributes?.length ? (
              <div>
                <dt>{copy.pets.facts.unknown}</dt>
                <dd>{pet.unknownAttributes.join(", ")}</dd>
              </div>
            ) : null}
            <div>
              <dt>{copy.pets.facts.shelter}</dt>
              <dd>{shelter?.name}</dd>
            </div>
            <div>
              <dt>{copy.pets.facts.area}</dt>
              <dd>{pet.area}</dd>
            </div>
          </dl>
          {shelter ? (
            <p className="pet-policy">{shelter.policySummary}</p>
          ) : null}
          <button type="button" className="btn" onClick={onApply}>
            {copy.pets.apply} <span aria-hidden="true">↗</span>
          </button>
        </div>
      ) : null}
    </ModalDialog>
  );
}
