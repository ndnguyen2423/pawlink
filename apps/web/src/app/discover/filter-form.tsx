"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useTransition,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";

/**
 * The catalogue filters. A chip applies as soon as it is toggled, so what looks
 * selected is always what the list below shows. It stays a plain GET form, so
 * the submit button still works before hydration or without JavaScript.
 */
export function FilterForm({
  query,
  children,
}: {
  /** The query string the current results were rendered from. */
  query: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  // Back, forward and in-app links change the URL without remounting the form.
  // While a navigation is pending the controls are ahead of the URL: leave them.
  useEffect(() => {
    if (pending || !form.current) return;
    const params = new URLSearchParams(query);
    for (const input of form.current.querySelectorAll("input")) {
      if (input.type === "checkbox") {
        input.checked = params.getAll(input.name).includes(input.value);
      } else if (input !== document.activeElement) {
        input.value = params.get(input.name) ?? "";
      }
    }
  }, [query, pending]);

  function apply() {
    if (!form.current) return;
    const params = new URLSearchParams();
    for (const [name, value] of new FormData(form.current)) {
      if (typeof value === "string" && value !== "") params.append(name, value);
    }
    const next = params.toString();
    startTransition(() => {
      router.push(next ? `/discover?${next}` : "/discover", { scroll: false });
    });
  }

  return (
    <form
      ref={form}
      className="filters"
      method="get"
      action="/discover"
      aria-busy={pending}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        apply();
      }}
      onChange={(event: ChangeEvent<HTMLFormElement>) => {
        const target: EventTarget = event.target;
        if (target instanceof HTMLInputElement && target.type === "checkbox") {
          apply();
        }
      }}
    >
      {children}
    </form>
  );
}
