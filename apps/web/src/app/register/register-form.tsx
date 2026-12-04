"use client";

import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import { FormMessage, TextField } from "@repo/ui/form";
import { identityCopy } from "../../modules/identity/ui/copy";
import { initialFormState } from "../_components/form-state";
import { registerAction } from "./actions";

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(
    registerAction,
    initialFormState,
  );
  const t = identityCopy.register;
  const fields = state.fields ?? {};
  return (
    <form className="pl-form" action={action} noValidate>
      {state.message ? <FormMessage>{state.message}</FormMessage> : null}
      <TextField
        id="email"
        name="email"
        type="email"
        label={t.email}
        autoComplete="email"
        defaultValue={state.values?.email}
        error={fields.email}
        required
      />
      <TextField
        id="displayName"
        name="displayName"
        type="text"
        label={t.displayName}
        autoComplete="name"
        defaultValue={state.values?.displayName}
        maxLength={100}
        error={fields.displayName}
        required
      />
      <TextField
        id="password"
        name="password"
        type="password"
        label={t.password}
        hint={t.passwordHint}
        autoComplete="new-password"
        error={fields.password}
        required
      />
      <input type="hidden" name="next" value={next} />
      <div className="pl-row">
        <Button type="submit" variant="primary" disabled={pending}>
          {t.submit}
        </Button>
      </div>
    </form>
  );
}
