import type { ClothesBrief, Pattern, PatternInput } from "@/types/patterns";

export interface PatternFormState {
  name: string;
  description: string;
  brand: string;
  material: string;
  price: string;
  is_active: boolean;
  gender_id: string;
  season_id: string;
  tag_ids: number[];
  clothes: ClothesBrief[];
}

export function toPatternForm(initial?: Pattern): PatternFormState {
  return {
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    brand: initial?.brand ?? "",
    material: initial?.material ?? "",
    price: initial ? String(Number(initial.price)) : "",
    is_active: initial?.is_active ?? true,
    gender_id: initial ? String(initial.gender.id) : "",
    season_id: initial ? String(initial.season.id) : "",
    tag_ids: initial?.tags.map((t) => t.id) ?? [],
    clothes: initial?.clothes ?? [],
  };
}

export function toPatternPayload(form: PatternFormState): PatternInput {
  return {
    name: form.name.trim(),
    description: form.description.trim() || null,
    brand: form.brand.trim() || null,
    material: form.material.trim() || null,
    price: form.price.trim(),
    is_active: form.is_active,
    gender_id: Number(form.gender_id),
    season_id: Number(form.season_id),
    tag_ids: [...form.tag_ids].sort((a, b) => a - b),
    clothes_ids: form.clothes.map((c) => c.id).sort((a, b) => a - b),
  };
}
