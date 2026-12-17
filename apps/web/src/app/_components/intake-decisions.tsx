"use client";

import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import { FormMessage, TextAreaField } from "@repo/ui/form";
import { intakeCopy } from "../../modules/appointment/ui/copy";
import type { StaffDecision } from "../../modules/intake/domain/status";
import { decideIntakeAction, supplyIntakeAction } from "../intake/actions";
import { initialFormState } from "./form-state";

/** UC21. The buttons are the decisions the server says are available now; the server checks again. */
export function DecisionForm({
  intakeId,
  decisions,
}: {
  intakeId: string;
  decisions: StaffDecision[];
}) {
  const [state, action, pending] = useActionState(
    decideIntakeAction,
    initialFormState,
  );
  const t = intakeCopy.decide;
  const f = state.fields ?? {};
  return (
    <form className="pl-form" action={action} noValidate>
      <input type="hidden" name="intakeId" value={intakeId} />
      <p>{t.help}</p>
      {state.message ? <FormMessage>{state.message}</FormMessage> : null}
      {decisions.includes("ask") ? (
        <TextAreaField
          id="decision-question"
          name="question"
          label={t.question}
          maxLength={500}
          rows={2}
          error={f.question}
        />
      ) : null}
      {decisions.includes("decline") || decisions.includes("close") ? (
        <TextAreaField
          id="decision-reason"
          name="reason"
          label={t.reason}
          maxLength={500}
          rows={2}
          error={f.reason}
        />
      ) : null}
      <div className="pl-row">
        {decisions.map((d) => (
          <Button
            key={d}
            type="submit"
            name="decision"
            value={d}
            variant={
              d === "accept" || d === "start_review" ? "primary" : "default"
            }
            disabled={pending}
          >
            {t.actions[d]}
          </Button>
        ))}
      </div>
    </form>
  );
}

/** UC10. Answers the question the page showed; the server accepts it only while that question is still the open one. */
export function SupplyForm({
  intakeId,
  questionId,
}: {
  intakeId: string;
  questionId: string;
}) {
  const [state, action, pending] = useActionState(
    supplyIntakeAction,
    initialFormState,
  );
  const t = intakeCopy.supply;
  return (
    <form className="pl-form" action={action} noValidate>
      <input type="hidden" name="intakeId" value={intakeId} />
      <input type="hidden" name="questionId" value={questionId} />
      <p>{t.help}</p>
      <TextAreaField
        id="supply-answer"
        name="answer"
        label={t.answer}
        defaultValue={state.values?.answer}
        maxLength={1000}
        error={state.fields?.answer}
        required
      />
      <div className="pl-row">
        <Button type="submit" variant="primary" disabled={pending}>
          {t.submit}
        </Button>
      </div>
    </form>
  );
}
