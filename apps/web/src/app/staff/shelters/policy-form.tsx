"use client";
import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import { FormMessage, TextAreaField } from "@repo/ui/form";
import type { ShelterPolicy } from "../../../modules/shelter/application/contracts";
import type { PolicyTopic } from "../../../modules/shelter/domain/policy";
import { initialFormState } from "../../_components/form-state";
import { savePolicy } from "./actions";

export function PolicyForm({
  id,
  topic,
  policy,
}: {
  id: string;
  topic: PolicyTopic;
  policy: ShelterPolicy | null;
}) {
  const [state, submit, pending] = useActionState(
    savePolicy.bind(null, id, topic),
    initialFormState,
  );
  return (
    <form action={submit} className="pl-form" noValidate>
      <input type="hidden" name="versionId" value={policy?.versionId ?? ""} />
      <TextAreaField
        id={topic + "-content"}
        name="content"
        label="Nội dung công khai"
        rows={5}
        maxLength={5000}
        required
        defaultValue={state.values?.content ?? policy?.content ?? ""}
        error={state.fields?.content}
      />
      <p>
        Mỗi lần công bố sẽ tạo một phiên bản mới. Đơn đã gửi vẫn giữ phiên bản
        cũ.
      </p>
      {state.message ? <FormMessage>{state.message}</FormMessage> : null}
      {state.data?.stale ? (
        <Button href={`/staff/shelters/${id}#${topic}`}>
          Tải lại chính sách
        </Button>
      ) : (
        <Button variant="primary" type="submit" disabled={pending}>
          {pending ? "Đang công bố…" : "Công bố chính sách"}
        </Button>
      )}
    </form>
  );
}
