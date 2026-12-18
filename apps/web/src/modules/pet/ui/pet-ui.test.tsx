import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CheckboxGroup, TextField } from "@repo/ui/form";
import { StateTile } from "@repo/ui/state";
import { Tag } from "@repo/ui/tag";
import type { PublicPetSummary } from "../domain/public-pet";
import { AGE_GROUPS, SIZES, SPECIES } from "../domain/values";
import {
  AGE_FILTER_OPTIONS,
  AGE_OPTIONS,
  SIZE_OPTIONS,
  SPECIES_OPTIONS,
  UNKNOWN,
  ageLabel,
  labelOrUnknown,
  orUnknown,
  sexLabel,
  sizeLabel,
  speciesLabel,
} from "./labels";
import { PetCard } from "./pet-card";

const pet: PublicPetSummary = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Mochi",
  species: "Cat",
  ageGroup: "Young",
  size: "Small",
  photo: {
    url: "/pet-images/meo-long-dai-lai.webp",
    altText: "Hình minh họa Mochi",
  },
  shelterName: "Trạm cứu hộ Nắng Mai",
};

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Vietnamese labels", () => {
  it("covers every stored enum value", () => {
    for (const v of SPECIES) expect(speciesLabel[v]).toBeTruthy();
    for (const v of AGE_GROUPS) expect(ageLabel[v]).toBeTruthy();
    for (const v of SIZES) expect(sizeLabel[v]).toBeTruthy();
    expect(sexLabel.Female).toBe("Cái");
    expect(sexLabel.Male).toBe("Đực");
  });

  it("keeps stored values as option values and shows Vietnamese labels", () => {
    expect(SPECIES_OPTIONS).toContainEqual({ value: "Dog", label: "Chó" });
    expect(SPECIES_OPTIONS).toContainEqual({ value: "Cat", label: "Mèo" });
    expect(AGE_OPTIONS).toContainEqual({ value: "Baby", label: "Con non" });
    // The public filter has three age groups; the recorded value stays available to staff.
    expect(AGE_FILTER_OPTIONS.map((o) => o.value)).toEqual([
      "Baby",
      "Young",
      "Adult",
    ]);
    expect(AGE_OPTIONS.map((o) => o.value)).toContain("Senior");
    expect(SIZE_OPTIONS).toContainEqual({ value: "Medium", label: "Vừa" });
  });

  it("shows Chưa rõ for a missing enum value", () => {
    expect(labelOrUnknown(null, ageLabel)).toBe(UNKNOWN);
    expect(labelOrUnknown("Adult", ageLabel)).toBe("Trưởng thành");
  });
});

describe("PetCard", () => {
  it("links the whole card to the pet detail and shows public facts", () => {
    const out = html(<PetCard pet={pet} />);
    expect(out).toContain('href="/pets/00000000-0000-4000-8000-000000000001"');
    expect(out).toContain(">Mochi</a>");
    expect(out).toContain("Tuổi: Trẻ");
    expect(out).toContain("Kích cỡ: Nhỏ");
    expect(out).toContain("Mèo");
    expect(out).toContain("Hình minh họa Mochi");
  });

  it("labels unknown age and size instead of guessing", () => {
    const out = html(<PetCard pet={{ ...pet, ageGroup: null, size: null }} />);
    expect(out).toContain("Tuổi: Chưa rõ");
    expect(out).toContain("Kích cỡ: Chưa rõ");
    expect(out).toContain("pl-tag--unknown");
  });

  it("shows a placeholder with a text alternative when there is no photo", () => {
    const out = html(<PetCard pet={{ ...pet, photo: null }} />);
    expect(out).toContain("Chưa có ảnh");
    expect(out).toContain('aria-label="Chưa có ảnh của bé"');
    expect(out).not.toContain("<img");
  });

  it("does not render internal or status fields", () => {
    const out = html(<PetCard pet={pet} />);
    for (const word of [
      "Published",
      "Available",
      "On Hold",
      "listing",
      "availability",
    ]) {
      expect(out).not.toContain(word);
    }
  });

  it("uses the same pastel backdrop for the same pet", () => {
    expect(html(<PetCard pet={pet} />)).toBe(html(<PetCard pet={pet} />));
  });
});

describe("states and form controls", () => {
  it("StateTile announces errors with role=alert and offers actions", () => {
    const out = html(
      <StateTile
        role="alert"
        title="Chưa tải được danh sách"
        actions={<a href="/discover">Thử lại</a>}
      >
        Có lỗi.
      </StateTile>,
    );
    expect(out).toContain('role="alert"');
    expect(out).toContain("Thử lại");
  });

  it("StateTile announces the empty state politely with role=status", () => {
    const out = html(
      <StateTile
        role="status"
        title="Chưa có bé nào phù hợp"
        actions={<a href="/discover">Xóa bộ lọc</a>}
      >
        Hãy thử từ khóa khác.
      </StateTile>,
    );
    expect(out).toContain('role="status"');
    expect(out).toContain("Xóa bộ lọc");
  });

  it("TextField ties its visible label to the input", () => {
    const out = html(
      <TextField id="q" name="q" label="Tìm theo tên" maxLength={100} />,
    );
    expect(out).toContain('for="q"');
    expect(out).toContain('id="q"');
    expect(out).toContain('maxLength="100"');
  });

  it("CheckboxGroup uses a fieldset legend, shares one name, and marks the selected chip", () => {
    const out = html(
      <CheckboxGroup
        name="species"
        legend="Loài"
        options={[
          { value: "Dog", label: "Chó" },
          { value: "Cat", label: "Mèo" },
        ]}
        selected={["Cat"]}
      />,
    );
    expect(out).toContain("<fieldset");
    expect(out).toContain("<legend");
    expect(out.match(/name="species"/g)).toHaveLength(2);
    const inputs = out.match(/<input[^>]*>/g) ?? [];
    expect(inputs.find((t) => t.includes('value="Cat"'))).toContain("checked");
    expect(inputs.find((t) => t.includes('value="Dog"'))).not.toContain(
      "checked",
    );
    expect(out).toContain("<span>Chó</span>");
  });

  it("Tag marks unknown values with a non-color cue", () => {
    expect(html(<Tag unknown>Chưa rõ</Tag>)).toContain("pl-tag--unknown");
  });
});

describe("orUnknown", () => {
  it.each([null, undefined, "", "   "])("returns Chưa rõ for %j", (value) => {
    expect(orUnknown(value)).toBe("Chưa rõ");
  });

  it("keeps a recorded value", () => {
    expect(orUnknown("Beagle")).toBe("Beagle");
  });
});
