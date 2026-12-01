import { Card } from "@/components/Card/Card";
import { Field, FieldRow } from "@/components/Field/Field";
import { TagPicker } from "@/components/TagPicker/TagPicker";
import type { NamedItem, Tag } from "@/types/clothes";
import type { PatternFormState } from "./patternFormState";
import { formatPrice } from "@/utils/format";
import { ClothesPicker } from "./ClothesPicker";

interface Props {
  form: PatternFormState;
  set: <K extends keyof PatternFormState>(key: K, value: PatternFormState[K]) => void;
  genders: NamedItem[];
  seasons: NamedItem[];
  tags: Tag[];
  autoFocus?: boolean;
}

export function PatternFields({ form, set, genders, seasons, tags, autoFocus }: Props) {
  const price = Number(form.price);

  return (
    <>
      <Card title="Asosiy ma'lumot" description="Saytdagi kartochka va batafsil sahifada ko'rinadi.">
        <div className="form-stack">
          <Field label="Nomi" required counter={[form.name.length, 200]}>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              maxLength={200}
              placeholder="Masalan: Klassik palto andozasi"
              required
              autoFocus={autoFocus}
            />
          </Field>

          <Field label="Tavsif" hint="O'lchamlar, qiyinlik darajasi, kerakli mato miqdori. Ixtiyoriy.">
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={5}
            />
          </Field>

          <FieldRow cols={3}>
            <Field
              label="Narx (so'm)"
              required
              hint={form.price === "" ? undefined : price === 0 ? "Bepul" : formatPrice(price)}
            >
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                placeholder="0 — bepul"
                required
              />
            </Field>
            <Field label="Brend">
              <input value={form.brand} onChange={(e) => set("brand", e.target.value)} maxLength={100} />
            </Field>
            <Field label="Material">
              <input
                value={form.material}
                onChange={(e) => set("material", e.target.value)}
                maxLength={100}
                placeholder="Tavsiya etilgan mato"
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

      <Card
        title="Qaysi kiyimlarga mos"
        description="Tanlangan kiyimlar sahifasida shu pattern ko'rsatiladi (va aksincha)."
      >
        <ClothesPicker selected={form.clothes} onChange={(v) => set("clothes", v)} />
      </Card>
    </>
  );
}
