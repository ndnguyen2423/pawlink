"use client";

import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import {
  FormMessage,
  SelectField,
  TextAreaField,
  TextField,
} from "@repo/ui/form";
import type { AppointmentType } from "../../modules/appointment/domain/appointment";
import { appointmentCopy, typeLabel } from "../../modules/appointment/ui/copy";
import { initialFormState } from "../_components/form-state";
import { newTimeAction, proposeAction, visitOutcomeAction } from "./actions";

const t = appointmentCopy;

/** UC21 proposal. Eligible types only; an intake handover has no place field because the shelter is the place. */
export function ProposeForm({
  kind,
  requestId,
  returnTo,
  types,
  zone,
}: {
  kind: "adoption" | "intake";
  requestId: string;
  returnTo: string;
  types: readonly AppointmentType[];
  zone: string;
}) {
  const [state, run, pending] = useActionState(proposeAction, initialFormState);
  if (types.length === 0) return <p>{t.propose.none}</p>;
  const only = types.length === 1 ? types[0] : null;
  const type = state.values?.type ?? only ?? types[0]!;
  return (
    <form className="pl-form" action={run} noValidate>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="requestId" value={requestId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      {state.message ? <FormMessage>{state.message}</FormMessage> : null}
      {only ? (
        <>
          <input type="hidden" name="type" value={only} />
          <p>
            <strong>{typeLabel[only]}</strong>
          </p>
        </>
      ) : (
        <SelectField
          id="appt-type"
          name="type"
          label={t.propose.type}
          options={types.map((x) => ({ value: x, label: typeLabel[x] }))}
          defaultValue={type}
          error={state.fields?.type}
          required
        />
      )}
      <TextField
        id="appt-date"
        name="date"
        type="date"
        label={t.propose.date}
        defaultValue={state.values?.date}
        error={state.fields?.time}
        required
      />
      <TextField
        id="appt-time"
        name="time"
        type="time"
        label={t.propose.time}
        hint={t.propose.zoneHint(zone)}
        defaultValue={state.values?.time}
        required
      />
      {kind === "intake" ? (
        <p>{t.propose.shelterLocation}</p>
      ) : (
        <TextField
          id="appt-location"
          name="location"
          type="text"
          label={t.propose.location}
          defaultValue={state.values?.location}
          maxLength={200}
          error={state.fields?.location}
          required
        />
      )}
      <div className="pl-row">
        <Button type="submit" variant="primary" disabled={pending}>
          {t.propose.submit}
        </Button>
      </div>
    </form>
  );
}

/** Counter-proposal on a pending appointment or a change of a confirmed one; shown only when the domain allows it. */
export function NewTimeForm({
  appointmentId,
  intent,
  expectedStatus,
  returnTo,
  label,
  zone,
  initial,
  hideLocation,
}: {
  appointmentId: string;
  /** What the party chose: answer a pending proposal, or change a Confirmed time. */
  intent: "counter" | "reschedule";
  /** The status the screen showed; the server refuses if it changed. */
  expectedStatus: string;
  returnTo: string;
  label: string;
  zone: string;
  initial: { date: string; time: string; location: string };
  hideLocation: boolean;
}) {
  const [state, run, pending] = useActionState(newTimeAction, initialFormState);
  return (
    <details>
      <summary>{label}</summary>
      <form className="pl-form" action={run} noValidate>
        <input type="hidden" name="appointmentId" value={appointmentId} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <input type="hidden" name="intent" value={intent} />
        <input type="hidden" name="expectedStatus" value={expectedStatus} />
        {state.message ? <FormMessage>{state.message}</FormMessage> : null}
        <p>
          {intent === "reschedule"
            ? t.actions.rescheduleWarning
            : t.actions.counterHelp}
        </p>
        <TextField
          id={`nt-date-${appointmentId}`}
          name="date"
          type="date"
          label={t.propose.date}
          defaultValue={state.values?.date ?? initial.date}
          error={state.fields?.time}
          required
        />
        <TextField
          id={`nt-time-${appointmentId}`}
          name="time"
          type="time"
          label={t.propose.time}
          hint={t.propose.zoneHint(zone)}
          defaultValue={state.values?.time ?? initial.time}
          required
        />
        {hideLocation ? (
          <input type="hidden" name="location" value={initial.location} />
        ) : (
          <TextField
            id={`nt-loc-${appointmentId}`}
            name="location"
            type="text"
            label={t.propose.location}
            defaultValue={state.values?.location ?? initial.location}
            maxLength={200}
            error={state.fields?.location}
            required
          />
        )}
        <div className="pl-row">
          <Button type="submit" disabled={pending}>
            {t.actions.newTimeSubmit}
          </Button>
        </div>
      </form>
    </details>
  );
}

/** UC22: the three visit outcomes; a reason is required for Not suitable and checked again on the server. */
export function VisitOutcomeForm({
  appointmentId,
  returnTo,
}: {
  appointmentId: string;
  returnTo: string;
}) {
  const [state, run, pending] = useActionState(
    visitOutcomeAction,
    initialFormState,
  );
  return (
    <details>
      <summary>{t.outcome.title}</summary>
      <form className="pl-form" action={run} noValidate>
        <input type="hidden" name="appointmentId" value={appointmentId} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <p>{t.outcome.help}</p>
        {state.message ? <FormMessage>{state.message}</FormMessage> : null}
        <SelectField
          id={`outcome-${appointmentId}`}
          name="outcome"
          label={t.outcome.title}
          options={[
            { value: "Suitable", label: t.outcome.Suitable },
            { value: "NotSuitable", label: t.outcome.NotSuitable },
            { value: "FurtherReview", label: t.outcome.FurtherReview },
          ]}
          defaultValue={state.values?.outcome}
          error={state.fields?.outcome}
          required
        />
        <TextAreaField
          id={`outcome-reason-${appointmentId}`}
          name="reason"
          label={t.outcome.reason}
          defaultValue={state.values?.reason}
          maxLength={500}
          rows={3}
          error={state.fields?.reason}
        />
        <div className="pl-row">
          <Button type="submit" variant="primary" disabled={pending}>
            {t.outcome.submit}
          </Button>
        </div>
      </form>
    </details>
  );
}
