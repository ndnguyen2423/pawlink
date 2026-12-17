"use client";
import { useActionState, useState } from "react";
import Image from "next/image";
import { Button } from "@repo/ui/button";
import {
  FormMessage,
  TextField,
  TextAreaField,
  SelectField,
} from "@repo/ui/form";
import type { StaffPet } from "../../../modules/pet/application/records";
import { MAX_PHOTO_BYTES } from "../../../modules/pet/domain/record";
import {
  SPECIES_OPTIONS,
  SIZE_OPTIONS,
  AGE_OPTIONS,
  sexLabel,
} from "../../../modules/pet/ui/labels";
import { initialFormState } from "../../_components/form-state";
import { saveAction } from "./actions";

const unknown = { value: "unknown", label: "Chưa rõ" };
export function Editor({
  pet,
  shelters,
}: {
  pet: StaffPet | null;
  shelters: { id: string; name: string }[];
}) {
  const [state, submit, pending] = useActionState(
    saveAction.bind(null, pet?.id ?? "new"),
    initialFormState,
  );
  const [large, setLarge] = useState(false);
  const f = state.fields ?? {},
    v = state.values ?? {};
  return (
    <form className="pl-form" action={submit}>
      {pet ? (
        <input type="hidden" name="version" value={pet.version} />
      ) : (
        <SelectField
          id="shelterId"
          name="shelterId"
          label="Trạm"
          required
          options={shelters.map((s) => ({ value: s.id, label: s.name }))}
          defaultValue={
            v.shelterId ?? (shelters.length === 1 ? shelters[0]?.id : "")
          }
        />
      )}
      <div className="pet-edit-fields">
        <TextField
          type="text"
          id="name"
          name="name"
          label="Tên thú cưng công khai"
          required
          maxLength={80}
          defaultValue={v.name ?? pet?.name}
          error={f.name}
        />
        <SelectField
          id="species"
          name="species"
          label="Loài"
          required
          options={SPECIES_OPTIONS}
          defaultValue={v.species ?? pet?.species}
          error={f.species}
        />
        <TextField
          type="text"
          id="breed"
          name="breed"
          label="Giống"
          maxLength={80}
          defaultValue={v.breed ?? pet?.breed ?? ""}
          error={f.breed}
        />
        <SelectField
          id="sex"
          name="sex"
          label="Giới tính"
          options={[
            unknown,
            ...Object.entries(sexLabel).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
          defaultValue={(v.sex ?? pet?.sex) || "unknown"}
          error={f.sex}
        />
        <SelectField
          id="ageGroup"
          name="ageGroup"
          label="Nhóm tuổi"
          options={[unknown, ...AGE_OPTIONS]}
          defaultValue={(v.ageGroup ?? pet?.ageGroup) || "unknown"}
          error={f.ageGroup}
        />
        <SelectField
          id="size"
          name="size"
          label="Kích thước"
          options={[unknown, ...SIZE_OPTIONS]}
          defaultValue={(v.size ?? pet?.size) || "unknown"}
          error={f.size}
        />
      </div>
      <TextAreaField
        id="traits"
        name="traits"
        rows={2}
        maxLength={2000}
        label="Đặc điểm (mỗi dòng một đặc điểm)"
        defaultValue={v.traits ?? pet?.traits.join("\n")}
        error={f.traits}
      />
      <TextAreaField
        id="description"
        name="description"
        label="Mô tả công khai"
        maxLength={2000}
        defaultValue={v.description ?? pet?.description ?? ""}
        error={f.description}
        hint="Chỉ nhập thông tin có thể công khai. Không ghi thông tin cá nhân của người giao thú."
      />
      <fieldset className="pl-fieldset">
        <legend>Ảnh thú cưng</legend>
        <div className="pl-row">
          {pet?.photos.map((photo) => (
            <label key={photo.id}>
              <Image
                src={photo.url}
                alt={photo.altText}
                width={112}
                height={112}
                unoptimized
                style={{
                  display: "block",
                  borderRadius: 16,
                  objectFit: "cover",
                }}
              />
              <input type="checkbox" name="remove" value={photo.id} /> Xóa ảnh
            </label>
          ))}
        </div>
        <label className="pl-stack">
          Thêm ảnh (JPEG, PNG hoặc WebP, tối đa 800 KB)
          <input
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ maxWidth: "100%" }}
            onChange={(e) =>
              setLarge((e.target.files?.[0]?.size ?? 0) > MAX_PHOTO_BYTES)
            }
          />
        </label>
        {large || f.photo ? (
          <FormMessage>
            {large
              ? "Ảnh vượt quá 800 KB. Vui lòng chọn ảnh nhỏ hơn."
              : f.photo}
          </FormMessage>
        ) : null}
      </fieldset>
      {state.message ? <FormMessage>{state.message}</FormMessage> : null}
      {state.data?.stale && pet ? (
        <Button href={`/staff/pets/${pet.id}`}>Tải lại hồ sơ</Button>
      ) : (
        <Button type="submit" variant="primary" disabled={pending || large}>
          {pending ? "Đang lưu…" : pet ? "Lưu thay đổi" : "Lưu hồ sơ nháp"}
        </Button>
      )}
    </form>
  );
}
