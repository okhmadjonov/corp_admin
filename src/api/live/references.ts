import { http } from "../http";
import type { referencesApi as demo } from "../mock/references";
import type { AgeCategory, ClothingType, GenderSlug, SeasonSlug } from "@/types/domain";
import { AGE_NO_LIMIT } from "@/utils/format";
import { dict } from "./adapters";

interface FixedDto {
  id: string;
  key: string;
  name: Record<string, string>;
}
interface AgeDto {
  id: string;
  genderId: string;
  name: Record<string, string>;
  minAgeMonths: number | null;
  maxAgeMonths: number | null;
  sortOrder: number;
  isActive: boolean;
  productsCount: number;
}
interface TypeDto {
  id: string;
  slug: string;
  name: Record<string, string>;
  sortOrder: number;
  isActive: boolean;
  productsCount: number;
}


const toAge = (a: AgeDto): AgeCategory => ({
  id: a.id,
  genderId: a.genderId,
  name: dict(a.name),
  minAgeMonths: a.minAgeMonths ?? 0,
  maxAgeMonths: a.maxAgeMonths ?? AGE_NO_LIMIT, // backend'da "50+" = null
  sortOrder: a.sortOrder,
  isActive: a.isActive,
  productsCount: a.productsCount,
});

const toType = (t: TypeDto): ClothingType => ({ id: t.id, slug: t.slug, name: dict(t.name), productsCount: t.productsCount });

export const referencesApi: typeof demo = {
  genders: async () =>
    (await http.get<FixedDto[]>("/admin/genders")).data.map((g) => ({ id: g.id, slug: g.key as GenderSlug, name: dict(g.name) })),
  seasons: async () =>
    (await http.get<FixedDto[]>("/admin/seasons")).data.map((s) => ({ id: s.id, slug: s.key as SeasonSlug, name: dict(s.name) })),

  ageCategories: async () => (await http.get<AgeDto[]>("/admin/age-categories")).data.map(toAge),
  createAgeCategory: async (input) => toAge((await http.post<AgeDto>("/admin/age-categories", input)).data),
  updateAgeCategory: async (id, input) => toAge((await http.put<AgeDto>(`/admin/age-categories/${id}`, input)).data),
  removeAgeCategory: async (id) => {
    await http.delete(`/admin/age-categories/${id}`);
  },

  clothingTypes: async () => (await http.get<TypeDto[]>("/admin/clothing-types")).data.map(toType),
  createClothingType: async (input) =>
    toType((await http.post<TypeDto>("/admin/clothing-types", { slug: input.slug || null, name: input.name, sortOrder: 0, isActive: true })).data),
  updateClothingType: async (id, input) => {
    // tartib va faollik UI'da tahrirlanmaydi — joriy qiymati saqlanadi
    const current = (await http.get<TypeDto>(`/admin/clothing-types/${id}`)).data;
    const body = { slug: input.slug || current.slug, name: input.name, sortOrder: current.sortOrder, isActive: current.isActive };
    return toType((await http.put<TypeDto>(`/admin/clothing-types/${id}`, body)).data);
  },
  removeClothingType: async (id) => {
    await http.delete(`/admin/clothing-types/${id}`);
  },
};
