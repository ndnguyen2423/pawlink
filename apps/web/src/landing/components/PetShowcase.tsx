"use client";

import { useMemo, useRef, useState } from "react";
import { copy } from "../content/copy";
import { pets } from "../content/pets";
import type { IllustrativePet } from "../content/types";
import { filterPets, type SpeciesFilter } from "../lib/filter-pets";
import { IllustrativeLabel } from "./IllustrativeLabel";
import { PetCard } from "./PetCard";
import { PetDialog } from "./PetDialog";
import { useNotice } from "./PrototypeNoticeProvider";
import { SectionHeading } from "./SectionHeading";

const filters: readonly { value: SpeciesFilter; label: string }[] = [
  { value: "all", label: copy.pets.filterAll },
  { value: "dog", label: copy.pets.filterDog },
  { value: "cat", label: copy.pets.filterCat },
];

/** Illustrative Pet Discovery: species filter, search, cards, and profile dialog. */
export function PetShowcase() {
  const [species, setSpecies] = useState<SpeciesFilter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<IllustrativePet | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const { openNotice } = useNotice();

  const visible = useMemo(
    () => filterPets(pets, species, query),
    [species, query],
  );

  return (
    <section
      id="pets"
      data-section
      tabIndex={-1}
      className="section wrap"
      aria-labelledby="pets-title"
    >
      <SectionHeading
        id="pets-title"
        eyebrow={copy.pets.eyebrow}
        intro={copy.pets.intro}
      >
        {copy.pets.titleLines[0]}
        <br />
        <em>{copy.pets.titleLines[1]}</em>
      </SectionHeading>

      <div className="pet-toolbar">
        <div className="chips" role="group" aria-label={copy.pets.filterLabel}>
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`chip${species === filter.value ? " selected" : ""}`}
              aria-pressed={species === filter.value}
              onClick={() => setSpecies(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <label className="search">
          <span className="sr-only">{copy.pets.searchLabel}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10" cy="10" r="6" />
            <path d="m15 15 5 5" />
          </svg>
          <input
            type="search"
            placeholder={copy.pets.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
          />
        </label>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {visible.length === 1 ? copy.pets.one : copy.pets.many(visible.length)}
      </p>

      {visible.length > 0 ? (
        <div className="pet-grid">
          {visible.map((pet) => (
            <PetCard
              key={pet.id}
              pet={pet}
              onMeet={(chosen, button) => {
                trigger.current = button;
                setSelected(chosen);
              }}
            />
          ))}
        </div>
      ) : (
        <p className="empty-state">{copy.pets.empty}</p>
      )}

      <div className="center pet-footnote">
        <a className="btn" href="/discover">
          {copy.pets.discoverAll} <span aria-hidden="true">↗</span>
        </a>
        <IllustrativeLabel>{copy.pets.illustrativeProfiles}</IllustrativeLabel>
        <p>{copy.pets.footnote}</p>
      </div>

      <PetDialog
        pet={selected}
        onClose={() => setSelected(null)}
        onApply={() => {
          const opener = trigger.current;
          setSelected(null);
          openNotice("apply", opener);
        }}
        returnFocusTo={() => trigger.current ?? undefined}
      />
    </section>
  );
}
