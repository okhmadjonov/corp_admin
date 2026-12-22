import { Card } from "@/components/Card/Card";
import { ChipPicker } from "@/components/ChipPicker/ChipPicker";
import { Field, FieldRow } from "@/components/Field/Field";
import { Switch } from "@/components/Switch/Switch";
import { TranslationsField } from "@/components/TranslationsField/TranslationsField";
import { slugify, uz } from "@/i18n/text";
import type { LocalizedText } from "@/i18n/types";
import type { AgeCategory, ClothingType, Gender, Season } from "@/types/domain";
import { formatAgeRange } from "@/utils/format";
import type { ProductFormState } from "./productFormState";

interface Props {
  form: ProductFormState;
  set: <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) => void;
  patch: (p: Partial<ProductFormState>) => void;
  errors: Record<string, string>;
  genders: Gender[];
  seasons: Season[];
  ages: AgeCategory[];
  types: ClothingType[];
}

/** Narxni "120 000" ko'rinishida yozish */
const groupDigits = (v: string) => v.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export function ProductFields({ form, set, patch, errors, genders, seasons, ages, types }: Props) {
  const genderAges = ages
    .filter((a) => a.genderId === form.genderId)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.minAgeMonths - b.minAgeMonths);

  const onText = (key: string, value: LocalizedText) => {
    if (key === "name") {
      patch({ name: value, ...(form.slugTouched ? {} : { slug: slugify(value.uz) }) });
    } else {
      set("description", value);
    }
  };

  return (
    <>
      <Card title="Nomi va tavsif" description="Sayt 4 tilda ishlaydi. O'zbekcha (lotin) majburiy, qolganlari tavsiya etiladi.">
        <TranslationsField
          fields={[
            { key: "name", label: "Nomi", required: true, maxLength: 120, placeholder: "Masalan: Ayollar abayasi lekalosi" },
            {
              key: "description",
              label: "Tavsif",
              multiline: true,
              maxLength: 2000,
              placeholder: "Lekalo haqida: o'lchamlar, mato tavsiyasi, tikish murakkabligi...",
            },
          ]}
          values={{ name: form.name, description: form.description }}
          onChange={onText}
          errors={{ name: errors.name }}
        />
      </Card>

      <Card title="Narx va o'lchamlar">
        <div className="form-stack">
          <Switch
            checked={form.free}
            onChange={(v) => set("free", v)}
            label="Tekin lekalo"
            description="Ro'yxatdan o'tgan har kim bepul yuklab oladi (Purchase manbasi: Free)."
          />
          <FieldRow>
            <Field label="Narx (so'm)" required={!form.free} error={errors.price} hint={form.free ? "Tekin — narx 0" : undefined}>
              <input
                inputMode="numeric"
                value={form.free ? "" : groupDigits(form.price)}
                onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))}
                placeholder={form.free ? "Tekin" : "120 000"}
                disabled={form.free}
                aria-invalid={!!errors.price}
              />
            </Field>
            <Field label="O'lchamlar oralig'i" hint="Masalan: 42–52 yoki 2–6 yosh">
              <input value={form.sizeRange} onChange={(e) => set("sizeRange", e.target.value)} maxLength={40} />
            </Field>
          </FieldRow>
          <Field
            label="Slug (sayt manzili)"
            required
            error={errors.slug}
            hint={
              <>
                Saytda: /p/<b>{form.slug || "..."}</b> · faqat lotin kichik harf, raqam va "-"
              </>
            }
          >
            <input
              value={form.slug}
              onChange={(e) => patch({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""), slugTouched: true })}
              maxLength={80}
              aria-invalid={!!errors.slug}
              spellCheck={false}
            />
          </Field>
        </div>
      </Card>

      <Card title="Kim uchun va qachon" description="Saytdagi katalog filtrlari shu ma'lumotlardan ishlaydi.">
        <div className="form-stack">
          <FieldRow>
            <Field label="Jins" required>
              <select
                value={form.genderId}
                onChange={(e) => patch({ genderId: e.target.value, ageCategoryId: "" })}
                aria-invalid={!!errors.ageCategoryId && !form.genderId}
              >
                <option value="">Tanlang</option>
                {genders.map((g) => (
                  <option key={g.id} value={g.id}>
                    {uz(g.name)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Yosh kategoriyasi" required error={errors.ageCategoryId}>
              <select
                value={form.ageCategoryId}
                onChange={(e) => set("ageCategoryId", e.target.value)}
                disabled={!form.genderId}
                aria-invalid={!!errors.ageCategoryId}
              >
                <option value="">{form.genderId ? "Tanlang" : "Avval jinsni tanlang"}</option>
                {genderAges.map((a) => (
                  <option key={a.id} value={a.id}>
                    {uz(a.name)} ({formatAgeRange(a.minAgeMonths, a.maxAgeMonths)})
                    {a.isActive ? "" : " — nofaol"}
                  </option>
                ))}
              </select>
            </Field>
          </FieldRow>
          <Field label="Kiyim turi" required error={errors.clothingTypeId}>
            <select
              value={form.clothingTypeId}
              onChange={(e) => set("clothingTypeId", e.target.value)}
              aria-invalid={!!errors.clothingTypeId}
            >
              <option value="">Tanlang</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {uz(t.name)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Fasllar" as="group" required error={errors.seasonIds} hint="Bir nechtasini tanlash mumkin">
            <ChipPicker
              options={seasons.map((s) => ({ id: s.id, label: uz(s.name) }))}
              value={form.seasonIds}
              onChange={(v) => set("seasonIds", v)}
            />
          </Field>
        </div>
      </Card>
    </>
  );
}
