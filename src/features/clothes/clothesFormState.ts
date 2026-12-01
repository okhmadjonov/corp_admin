import type { Clothes, ClothesInput } from "@/types/clothes";

export interface ClothesFormState {
  name: string;
  description: string;
  brand: string;
  material: string;
  is_active: boolean;
  gender_id: string;
  season_id: string;
  tag_ids: number[];
}

export function toClothesForm(initial?: Clothes): ClothesFormState {
  return {
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    brand: initial?.brand ?? "",
    material: initial?.material ?? "",
    is_active: initial?.is_active ?? true,
    gender_id: initial ? String(initial.gender.id) : "",
    season_id: initial ? String(initial.season.id) : "",
    tag_ids: initial?.tags.map((t) => t.id) ?? [],
  };
}

export function toClothesPayload(form: ClothesFormState, initial?: Clothes): ClothesInput {
  return {
    name: form.name.trim(),
    description: form.description.trim() || null,
    brand: form.brand.trim() || null,
    material: form.material.trim() || null,
    is_active: form.is_active,
    gender_id: Number(form.gender_id),
    season_id: Number(form.season_id),
    tag_ids: [...form.tag_ids].sort((a, b) => a - b),
    // pattern bog'lanishlari bu formada o'zgarmaydi, mavjudlari saqlanib qoladi
    pattern_ids: initial?.patterns.map((p) => p.id) ?? [],
  };
}
