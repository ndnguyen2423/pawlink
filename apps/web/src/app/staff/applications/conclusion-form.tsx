"use client";

import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import { TextAreaField } from "@repo/ui/form";
import { staffCopy } from "../../../modules/adoption/ui/staff-copy";
import { initialFormState } from "../../_components/form-state";
import { concludeAction } from "./actions";

/** UC22-A2: the final conclusion after a visit that needed further review. */
export function ConclusionForm({
  applicationId,
  visitAppointmentId,
}: {
  applicationId: string;
  visitAppointmentId: string;
}) {
  const [state, run, pending] = useActionState(
    concludeAction,
    initialFormState,
  );
  const t = staffCopy.conclusion;
  const chosen = state.values?.result ?? "Suitable";
  return (
    <form className="pl-form" action={run} noValidate>
      <input type="hidden" name="applicationId" value={applicationId} />
      <input
        type="hidden"
        name="visitAppointmentId"
        value={visitAppointmentId}
      />
      <fieldset className="pl-fieldset">
        <legend className="pl-legend">{t.result}</legend>
        <div className="pl-chips">
          <label className="pl-chip">
            <input
              type="radio"
              name="result"
              value="Suitable"
              defaultChecked={chosen === "Suitable"}
            />
            <span>{t.suitable}</span>
          </label>
          <label className="pl-chip">
            <input
              type="radio"
              name="result"
              value="NotSuitable"
              defaultChecked={chosen === "NotSuitable"}
            />
            <span>{t.notSuitable}</span>
          </label>
        </div>
      </fieldset>
      <TextAreaField
        id="conclusion-reason"
        name="reason"
        label={t.reason}
        defaultValue={state.values?.reason}
        maxLength={500}
        rows={3}
        error={state.fields?.reason}
      />
      <div className="pl-row">
        <Button type="submit" variant="primary" disabled={pending}>
          {t.submit}
        </Button>
      </div>
    </form>
  );
}
