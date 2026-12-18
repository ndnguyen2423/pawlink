"use client";

import { useActionState, useState } from "react";
import { Button } from "@repo/ui/button";
import {
  FormMessage,
  SelectField,
  TextAreaField,
  TextField,
} from "@repo/ui/form";
import { intakeCopy } from "../../../../modules/appointment/ui/copy";
import type { IntakeShelterOption } from "../../../../modules/intake/application/ports";
import { initialFormState } from "../../../_components/form-state";
import { submitIntakeAction } from "../../../intake/actions";

type Kind = "Owner Surrender" | "Found Animal";

const SPECIES_OPTIONS = Object.entries(intakeCopy.species).map(
  ([value, label]) => ({ value, label }),
);

/** UC12. Only the fields of the chosen type are rendered, so only those are sent. */
export function IntakeForm({
  shelters,
  initialShelter,
}: {
  shelters: IntakeShelterOption[];
  initialShelter: string | undefined;
}) {
  const [state, action, pending] = useActionState(
    submitIntakeAction,
    initialFormState,
  );
  const t = intakeCopy.form;
  const f = state.fields ?? {};
  const v = state.values ?? {};
  const [shelterId, setShelterId] = useState(
    v.shelterId ?? initialShelter ?? "",
  );
  const selected = shelters.find((s) => s.id === shelterId);
  const [kind, setKind] = useState<Kind>(
    v.kind === "Found Animal" ? "Found Animal" : "Owner Surrender",
  );
  const surrender = kind === "Owner Surrender";
  return (
    // A successful submission redirects. On validation, a native reset would
    // restore the initial shelter option while the policy still points to the new one.
    <form
      className="pl-form"
      action={action}
      onReset={(event) => event.preventDefault()}
      noValidate
    >
      {state.message ? <FormMessage>{state.message}</FormMessage> : null}
      <fieldset className="pl-fieldset">
        <legend>{t.kind}</legend>
        {(["Owner Surrender", "Found Animal"] as const).map((k) => (
          <label key={k} className="pl-radio">
            <input
              type="radio"
              name="kind"
              value={k}
              checked={kind === k}
              onChange={() => setKind(k)}
            />{" "}
            {intakeCopy.kind[k]}
          </label>
        ))}
      </fieldset>
      <SelectField
        id="shelterId"
        name="shelterId"
        label={t.shelter}
        options={shelters.map((s) => ({ value: s.id, label: s.name }))}
        value={selected?.id ?? ""}
        onChange={(event) => setShelterId(event.currentTarget.value)}
        error={f.shelterId}
        required
      />
      <div aria-live="polite">
        {selected ? (
          <p>
            <a
              className="pl-link"
              href={`/shelters/${selected.id}#intake`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chính sách tiếp nhận của {selected.name} (mở tab mới)
            </a>
            {!selected.hasIntakePolicy ? (
              <>
                <br />
                Trạm chưa công bố chính sách tiếp nhận.{" "}
                <a
                  className="pl-link"
                  href={`/shelters/${selected.id}#contact`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Liên hệ trạm
                </a>{" "}
                để biết thêm chi tiết.
              </>
            ) : null}
          </p>
        ) : null}
      </div>
      <TextField
        id="animalName"
        name="animalName"
        type="text"
        label={surrender ? t.animalName : t.animalNameFound}
        defaultValue={v.animalName}
        maxLength={80}
        error={f.animalName}
        required={surrender}
      />
      <SelectField
        id="species"
        name="species"
        label={t.species}
        options={SPECIES_OPTIONS}
        defaultValue={v.species}
        error={f.species}
        required
      />
      <TextAreaField
        id="description"
        name="description"
        label={surrender ? t.description : t.descriptionFound}
        defaultValue={v.description}
        maxLength={1000}
        error={f.description}
        required={surrender}
      />
      {surrender ? (
        <>
          <TextField
            id="carerName"
            name="carerName"
            type="text"
            label={t.carerName}
            defaultValue={v.carerName}
            maxLength={100}
            error={f.carerName}
            required
          />
          <TextAreaField
            id="surrenderReason"
            name="surrenderReason"
            label={t.surrenderReason}
            defaultValue={v.surrenderReason}
            maxLength={1000}
            error={f.surrenderReason}
            required
          />
        </>
      ) : (
        <>
          <TextField
            id="foundDate"
            name="foundDate"
            type="date"
            label={t.foundDate}
            defaultValue={v.foundDate}
            error={f.foundDate}
            required
          />
          <TextField
            id="foundTime"
            name="foundTime"
            type="time"
            label={t.foundTime}
            defaultValue={v.foundTime}
            error={f.foundTime}
            required
          />
          <TextField
            id="foundLocation"
            name="foundLocation"
            type="text"
            label={t.foundLocation}
            defaultValue={v.foundLocation}
            maxLength={200}
            error={f.foundLocation}
            required
          />
          <TextAreaField
            id="identifyingFeatures"
            name="identifyingFeatures"
            label={t.features}
            defaultValue={v.identifyingFeatures}
            maxLength={1000}
            error={f.identifyingFeatures}
            required
          />
          <TextAreaField
            id="observedCondition"
            name="observedCondition"
            label={t.condition}
            defaultValue={v.observedCondition}
            maxLength={1000}
            error={f.observedCondition}
            required
          />
        </>
      )}
      <div className="pl-row">
        <Button type="submit" variant="primary" disabled={pending}>
          {t.submit}
        </Button>
        <Button href="/me/intake">{t.cancel}</Button>
      </div>
    </form>
  );
}
