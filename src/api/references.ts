/**
 * Ma'lumotnomalar. Backend'da:
 * GET /api/v1/genders, /seasons (seed, faqat o'qish);
 * GET|POST|PUT|DELETE /api/v1/age-categories, /api/v1/clothing-types.
 */
import type { AgeCategory, AgeCategoryInput, ClothingType, ClothingTypeInput, Gender, Season } from "@/types/domain";
import { ApiError, db, delay, newId, persist } from "./mock/db";

function countBy(key: "ageCategoryId" | "clothingTypeId", id: string) {
  return db().products.filter((p) => p[key] === id).length;
}

export const referencesApi = {
  genders: (): Promise<Gender[]> => delay(db().genders, 120),
  seasons: (): Promise<Season[]> => delay(db().seasons, 120),

  ageCategories: (): Promise<AgeCategory[]> =>
    delay(
      db()
        .ageCategories.map((a) => ({ ...a, productsCount: countBy("ageCategoryId", a.id) }))
        .sort((a, b) => a.genderId.localeCompare(b.genderId) || a.sortOrder - b.sortOrder),
      150,
    ),

  async createAgeCategory(input: AgeCategoryInput): Promise<AgeCategory> {
    validateAge(input);
    const row = { id: newId(), ...input };
    db().ageCategories.push(row);
    persist();
    return delay({ ...row, productsCount: 0 });
  },

  async updateAgeCategory(id: string, input: AgeCategoryInput): Promise<AgeCategory> {
    validateAge(input);
    const row = db().ageCategories.find((a) => a.id === id);
    if (!row) throw new ApiError(404, "Yosh kategoriyasi topilmadi");
    if (row.genderId !== input.genderId && countBy("ageCategoryId", id) > 0)
      throw new ApiError(409, "Bu kategoriyada lekalolar bor, jinsini o'zgartirib bo'lmaydi");
    Object.assign(row, input);
    persist();
    return delay({ ...row, productsCount: countBy("ageCategoryId", id) });
  },

  async removeAgeCategory(id: string): Promise<void> {
    const n = countBy("ageCategoryId", id);
    if (n > 0) throw new ApiError(409, `Bu kategoriyada ${n} ta lekalo bor. Avval ularni boshqa kategoriyaga o'tkazing`);
    db().ageCategories = db().ageCategories.filter((a) => a.id !== id);
    persist();
    await delay(null);
  },

  clothingTypes: (): Promise<ClothingType[]> =>
    delay(db().clothingTypes.map((c) => ({ ...c, productsCount: countBy("clothingTypeId", c.id) })), 150),

  async createClothingType(input: ClothingTypeInput): Promise<ClothingType> {
    uniqueSlug(input.slug);
    const row = { id: newId(), ...input };
    db().clothingTypes.push(row);
    persist();
    return delay({ ...row, productsCount: 0 });
  },

  async updateClothingType(id: string, input: ClothingTypeInput): Promise<ClothingType> {
    uniqueSlug(input.slug, id);
    const row = db().clothingTypes.find((c) => c.id === id);
    if (!row) throw new ApiError(404, "Kiyim turi topilmadi");
    Object.assign(row, input);
    persist();
    return delay({ ...row, productsCount: countBy("clothingTypeId", id) });
  },

  async removeClothingType(id: string): Promise<void> {
    const n = countBy("clothingTypeId", id);
    if (n > 0) throw new ApiError(409, `Bu turda ${n} ta lekalo bor. Avval ularni boshqa turga o'tkazing`);
    db().clothingTypes = db().clothingTypes.filter((c) => c.id !== id);
    persist();
    await delay(null);
  },
};

function validateAge(input: AgeCategoryInput) {
  if (input.minAgeMonths >= input.maxAgeMonths) throw new ApiError(400, "Yosh oralig'i noto'g'ri: \"dan\" \"gacha\"dan kichik bo'lsin");
}

function uniqueSlug(slug: string, exceptId?: string) {
  if (db().clothingTypes.some((c) => c.slug === slug && c.id !== exceptId))
    throw new ApiError(409, `"${slug}" slug band`);
}
