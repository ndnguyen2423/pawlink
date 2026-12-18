"use client";

import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import {
  CheckboxField,
  FormMessage,
  SelectField,
  TextAreaField,
  TextField,
} from "@repo/ui/form";
import {
  adoptionCopy,
  housingLabel,
} from "../../../modules/adoption/ui/labels";
import { initialFormState } from "../../_components/form-state";
import { submitApplicationAction } from "./actions";

const HOUSING_OPTIONS = Object.entries(housingLabel).map(([value, label]) => ({
  value,
  label,
}));

export function ApplicationForm({
  petId,
  policyVersionId,
}: {
  petId: string;
  policyVersionId: string;
}) {
  const [state, action, pending] = useActionState(
    submitApplicationAction,
    initialFormState,
  );
  const t = adoptionCopy.form;
  const f = state.fields ?? {};
  const v = state.values ?? {};
  return (
    <form className="pl-form" action={action} noValidate>
      {state.message ? (
        <FormMessage>
          {state.message}{" "}
          {state.data?.existingId ? (
            <a
              className="pl-link"
              href={`/me/requests/${state.data.existingId}`}
            >
              {t.seeExisting}
            </a>
          ) : null}
          {state.data?.unavailable ? (
            <a className="pl-link" href="/discover">
              {t.backToDiscover}
            </a>
          ) : null}
        </FormMessage>
      ) : null}
      <input type="hidden" name="petId" value={petId} />
      <input type="hidden" name="policyVersionId" value={policyVersionId} />
      <TextField
        id="contactName"
        name="contactName"
        type="text"
        label={t.contactName}
        autoComplete="name"
        defaultValue={v.contactName}
        maxLength={100}
        error={f.contactName}
        required
      />
      <TextField
        id="contactPhone"
        name="contactPhone"
        type="tel"
        label={t.contactPhone}
        autoComplete="tel"
        defaultValue={v.contactPhone}
        maxLength={20}
        error={f.contactPhone}
        required
      />
      <TextField
        id="contactAddress"
        name="contactAddress"
        type="text"
        label={t.contactAddress}
        autoComplete="street-address"
        defaultValue={v.contactAddress}
        maxLength={200}
        error={f.contactAddress}
        required
      />
      <SelectField
        id="housingType"
        name="housingType"
        label={t.housingType}
        options={HOUSING_OPTIONS}
        defaultValue={v.housingType}
        error={f.housingType}
        required
      />
      <TextAreaField
        id="housingNotes"
        name="housingNotes"
        label={t.housingNotes}
        defaultValue={v.housingNotes}
        maxLength={500}
        rows={3}
        error={f.housingNotes}
      />
      <TextAreaField
        id="experience"
        name="experience"
        label={t.experience}
        defaultValue={v.experience}
        maxLength={1000}
        error={f.experience}
        required
      />
      <TextAreaField
        id="carePlan"
        name="carePlan"
        label={t.carePlan}
        defaultValue={v.carePlan}
        maxLength={1000}
        error={f.carePlan}
        required
      />
      <CheckboxField
        id="acknowledged"
        name="acknowledged"
        label={t.acknowledge}
        error={f.acknowledged}
        required
      />
      <div className="pl-row">
        <Button type="submit" variant="primary" disabled={pending}>
          {t.submit}
        </Button>
        <Button href={`/pets/${petId}`}>
          {adoptionCopy.detail.back.replace("← ", "")}
        </Button>
      </div>
    </form>
  );
}
