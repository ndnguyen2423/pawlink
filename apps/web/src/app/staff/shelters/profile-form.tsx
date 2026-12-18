"use client";
import { useActionState } from "react";
import { Button } from "@repo/ui/button";
import { FormMessage, TextField, TextAreaField } from "@repo/ui/form";
import type { StaffProfile } from "../../../modules/shelter/application/profiles";
import { initialFormState } from "../../_components/form-state";
import { saveProfile } from "./actions";

export function ProfileForm({ profile }: { profile: StaffProfile }) {
  const [state, submit, pending] = useActionState(
    saveProfile.bind(null, profile.id),
    initialFormState,
  );
  const errors = state.fields ?? {};
  const values = { ...profile, ...state.values };
  return (
    <form action={submit} className="pl-form" noValidate>
      <input type="hidden" name="revision" value={profile.revision} />
      <TextField
        id="name"
        name="name"
        type="text"
        label="Tên trạm"
        maxLength={120}
        required
        defaultValue={values.name}
        error={errors.name}
      />
      <TextField
        id="address"
        name="address"
        type="text"
        label="Địa chỉ"
        maxLength={250}
        required
        defaultValue={values.address}
        error={errors.address}
      />
      <fieldset className="shelter-contact">
        <legend>Liên hệ công khai</legend>
        <p>
          Điền số điện thoại, email hoặc cả hai. Chỉ dùng thông tin của trạm.
        </p>
        <TextField
          id="phone"
          name="phone"
          type="tel"
          label="Điện thoại"
          maxLength={24}
          defaultValue={values.phone}
          error={errors.phone}
        />
        <TextField
          id="email"
          name="email"
          type="email"
          label="Email"
          maxLength={254}
          defaultValue={values.email}
          error={errors.email}
        />
      </fieldset>
      <TextField
        id="hours"
        name="hours"
        type="text"
        label="Giờ mở cửa"
        maxLength={200}
        defaultValue={values.hours}
        error={errors.hours}
      />
      <TextAreaField
        id="introduction"
        name="introduction"
        label="Giới thiệu"
        maxLength={2000}
        defaultValue={values.introduction}
        error={errors.introduction}
      />
      {state.message ? <FormMessage>{state.message}</FormMessage> : null}
      {state.data?.stale ? (
        <Button href={`/staff/shelters/${profile.id}`}>Tải lại hồ sơ</Button>
      ) : (
        <Button variant="primary" type="submit" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu hồ sơ trạm"}
        </Button>
      )}
    </form>
  );
}
