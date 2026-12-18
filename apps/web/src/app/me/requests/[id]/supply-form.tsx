"use client";

import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import { FormMessage, TextAreaField } from "@repo/ui/form";
import { adoptionCopy } from "../../../../modules/adoption/ui/labels";
import { initialFormState } from "../../../_components/form-state";
import { supplyInformationAction } from "./actions";

export function SupplyForm({
  applicationId,
  questionId,
}: {
  applicationId: string;
  questionId: string;
}) {
  const [state, action, pending] = useActionState(
    supplyInformationAction,
    initialFormState,
  );
  const t = adoptionCopy.detail;
  return (
    <form className="pl-form" action={action} noValidate>
      {state.message ? <FormMessage>{state.message}</FormMessage> : null}
      <input type="hidden" name="applicationId" value={applicationId} />
      <input type="hidden" name="questionId" value={questionId} />
      <TextAreaField
        id="answer"
        name="answer"
        label={t.answerLabel}
        defaultValue={state.values?.answer}
        maxLength={1000}
        error={state.fields?.answer}
        required
      />
      <div className="pl-row">
        <Button type="submit" variant="primary" disabled={pending}>
          {t.answerSubmit}
        </Button>
      </div>
    </form>
  );
}
