"use server";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { updateProfile } from "../../../modules/shelter/application/profiles";
import { getActor } from "../../_auth/session";
import { text, type FormState } from "../../_components/form-state";
import { profiles, policies } from "../../_composition/shelter";
import { publishPolicy } from "../../../modules/shelter/application/policies";

export async function savePolicy(
  id: string,
  topic: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  const actor = await getActor();
  if (!actor) redirect("/sign-in?next=/staff/shelters");
  const content = text(data, "content");
  const result = await publishPolicy(
    policies(),
    actor,
    id,
    topic,
    text(data, "versionId"),
    content,
  );
  if (result.kind === "validation")
    return { fields: result.fields, values: { content } };
  if (result.kind === "conflict")
    return {
      message:
        "Chính sách đã thay đổi. Hãy tải lại và đọc bản mới trước khi công bố.",
      data: { stale: "yes" },
      values: { content },
    };
  if (result.kind !== "ok") notFound();
  revalidatePath(`/shelters/${id}`);
  redirect(`/staff/shelters/${id}?saved=${topic}#${topic}`);
}

export async function saveProfile(
  id: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  const actor = await getActor();
  if (!actor) redirect("/sign-in?next=/staff/shelters");
  const values = {
    name: text(data, "name"),
    address: text(data, "address"),
    phone: text(data, "phone"),
    email: text(data, "email"),
    hours: text(data, "hours"),
    introduction: text(data, "introduction"),
  };
  const result = await updateProfile(
    profiles(),
    actor,
    id,
    text(data, "revision"),
    values,
  );
  if (result.kind === "validation")
    return {
      fields: result.fields,
      values,
      message: "Kiểm tra lại thông tin bên dưới.",
    };
  if (result.kind === "conflict")
    return {
      message: "Hồ sơ vừa được cập nhật. Hãy tải lại trước khi sửa.",
      data: { stale: "yes" },
      values,
    };
  if (result.kind !== "ok") notFound();
  revalidatePath(`/shelters/${id}`);
  redirect(`/staff/shelters/${id}?saved=profile`);
}
