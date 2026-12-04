"use client";

import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import { FormMessage, TextField } from "@repo/ui/form";
import { identityCopy } from "../../modules/identity/ui/copy";
import { initialFormState } from "../_components/form-state";
import { signInAction } from "./actions";

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(
    signInAction,
    initialFormState,
  );
  const t = identityCopy.signIn;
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
        required
      />
      <TextField
        id="password"
        name="password"
        type="password"
        label={t.password}
        autoComplete="current-password"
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
