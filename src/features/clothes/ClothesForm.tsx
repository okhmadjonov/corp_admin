import { Card } from "@/components/Card/Card";
import { Field, FieldRow } from "@/components/Field/Field";
import { TagPicker } from "@/components/TagPicker/TagPicker";
import type { NamedItem, Tag } from "@/types/clothes";
import type { ClothesFormState } from "./clothesFormState";

interface Props {
  form: ClothesFormState;
  set: <K extends keyof ClothesFormState>(key: K, value: ClothesFormState[K]) => void;
  genders: NamedItem[];
  seasons: NamedItem[];
  tags: Tag[];
  autoFocus?: boolean;
}

/** Kiyimning asosiy maydonlari (forma ichida ikki kartochka) */
export function ClothesFields({ form, set, genders, seasons, tags, autoFocus }: Props) {
  return (
    <>
      <Card title="Asosiy ma'lumot" description="Saytdagi kartochka va batafsil sahifada ko'rinadi.">
        <div className="form-stack">
          <Field label="Nomi" required counter={[form.name.length, 200]}>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              maxLength={200}
              placeholder="Masalan: Klassik palto"
              required
              autoFocus={autoFocus}
            />
          </Field>

          <Field label="Tavsif" hint="Mato, bichim, parvarish bo'yicha ma'lumot. Ixtiyoriy.">
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={5}
            />
          </Field>

          <FieldRow>
            <Field label="Brend">
              <input
                value={form.brand}
                onChange={(e) => set("brand", e.target.value)}
                maxLength={100}
                placeholder="Zara"
              />
            </Field>
            <Field label="Material">
              <input
                value={form.material}
                onChange={(e) => set("material", e.target.value)}
                maxLength={100}
                placeholder="Jun 70%, poliester 30%"
              />
            </Field>
          </FieldRow>
        </div>
      </Card>

      <Card title="Tasnif" description="Saytdagi filtrlar shu maydonlar bo'yicha ishlaydi.">
        <div className="form-stack">
          <FieldRow>
            <Field label="Jins / yosh" required>
              <select value={form.gender_id} onChange={(e) => set("gender_id", e.target.value)} required>
                <option value="">Tanlang</option>
                {genders.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Fasl" required>
              <select value={form.season_id} onChange={(e) => set("season_id", e.target.value)} required>
                <option value="">Tanlang</option>
                {seasons.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
          </FieldRow>

          <Field label="Teglar" as="group">
            <TagPicker tags={tags} value={form.tag_ids} onChange={(ids) => set("tag_ids", ids)} />
          </Field>
        </div>
      </Card>
    </>
  );
}
