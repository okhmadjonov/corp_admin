import { emptyText } from "@/i18n/text";
import type { LocalizedText } from "@/i18n/types";
import type { Product, ProductInput } from "@/types/domain";

export interface ProductFormState {
  name: LocalizedText;
  description: LocalizedText;
  slug: string;
  /** slug qo'lda o'zgartirilganmi (aks holda nomdan avtomatik) */
  slugTouched: boolean;
  price: string;
  free: boolean;
  sizeRange: string;
  genderId: string;
  ageCategoryId: string;
  clothingTypeId: string;
  seasonIds: string[];
  isActive: boolean;
}

export function toProductForm(p: Product | undefined, genderOf: (ageId: string) => string): ProductFormState {
  return {
    name: p ? { ...p.name } : emptyText(),
    description: p ? { ...p.description } : emptyText(),
    slug: p?.slug ?? "",
    slugTouched: !!p,
    price: p && p.price > 0 ? String(p.price) : "",
    free: p ? p.price === 0 : false,
    sizeRange: p?.sizeRange ?? "",
    genderId: p ? genderOf(p.ageCategoryId) : "",
    ageCategoryId: p?.ageCategoryId ?? "",
    clothingTypeId: p?.clothingTypeId ?? "",
    seasonIds: p ? [...p.seasonIds] : [],
    isActive: p?.isActive ?? true,
  };
}

const trimText = (t: LocalizedText): LocalizedText => ({
  uz: t.uz.trim(),
  "uz-Cyrl": t["uz-Cyrl"].trim(),
  ru: t.ru.trim(),
  en: t.en.trim(),
});

export function toProductPayload(f: ProductFormState): ProductInput {
  return {
    slug: f.slug.trim(),
    name: trimText(f.name),
    description: trimText(f.description),
    price: f.free ? 0 : Number(f.price.replace(/\s/g, "")) || 0,
    sizeRange: f.sizeRange.trim(),
    isActive: f.isActive,
    ageCategoryId: f.ageCategoryId,
    clothingTypeId: f.clothingTypeId,
    seasonIds: [...f.seasonIds].sort(),
  };
}

/** Saqlashdan oldingi tekshiruv: maydon -> xato matni */
export function validateProduct(f: ProductFormState): Record<string, string> {
  const e: Record<string, string> = {};
  if (!f.name.uz.trim()) e.name = "O'zbekcha nom majburiy";
  if (!f.slug.trim()) e.slug = "Slug majburiy";
  if (!f.free && !(Number(f.price.replace(/\s/g, "")) > 0)) e.price = "Narxni kiriting yoki \"Tekin\" ni belgilang";
  if (!f.ageCategoryId) e.ageCategoryId = "Yosh kategoriyasini tanlang";
  if (!f.clothingTypeId) e.clothingTypeId = "Kiyim turini tanlang";
  if (f.seasonIds.length === 0) e.seasonIds = "Kamida bitta faslni tanlang";
  return e;
}
