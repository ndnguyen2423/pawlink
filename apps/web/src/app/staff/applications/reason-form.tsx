"use client";

import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import { TextAreaField } from "@repo/ui/form";
import { initialFormState, type FormState } from "../../_components/form-state";

/** A decision form with one required text field (a question or a reason). */
export function DecisionForm({
  action,
  applicationId,
  name,
  label,
  submit,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  applicationId: string;
  name: "question" | "reason";
  label: string;
  submit: string;
}) {
  const [state, run, pending] = useActionState(action, initialFormState);
  return (
    <form className="pl-form" action={run} noValidate>
      <input type="hidden" name="applicationId" value={applicationId} />
      <TextAreaField
        id={`${name}-${submit}`}
        name={name}
        label={label}
        defaultValue={state.values?.[name]}
        maxLength={1000}
        rows={3}
        error={state.fields?.[name]}
        required
      />
      <div className="pl-row">
        <Button type="submit" disabled={pending}>
          {submit}
        </Button>
      </div>
    </form>
  );
}
