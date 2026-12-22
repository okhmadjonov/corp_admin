import { useQuery } from "@tanstack/react-query";
import { referencesApi } from "@/api/references";
import type { AgeCategory, ClothingType, Gender, Season } from "@/types/domain";

export const refKeys = {
  genders: ["references", "genders"] as const,
  seasons: ["references", "seasons"] as const,
  ages: ["references", "ages"] as const,
  types: ["references", "types"] as const,
};

/** Ma'lumotnomalar (jins, fasl, yosh, kiyim turi) + id bo'yicha tez qidirish */
export function useReferences() {
  const genders = useQuery({ queryKey: refKeys.genders, queryFn: referencesApi.genders, staleTime: Infinity });
  const seasons = useQuery({ queryKey: refKeys.seasons, queryFn: referencesApi.seasons, staleTime: Infinity });
  const ages = useQuery({ queryKey: refKeys.ages, queryFn: referencesApi.ageCategories });
  const types = useQuery({ queryKey: refKeys.types, queryFn: referencesApi.clothingTypes });

  const byId = <T extends { id: string }>(list?: T[]) => new Map((list ?? []).map((x) => [x.id, x]));

  return {
    genders: genders.data ?? ([] as Gender[]),
    seasons: seasons.data ?? ([] as Season[]),
    ages: ages.data ?? ([] as AgeCategory[]),
    types: types.data ?? ([] as ClothingType[]),
    genderMap: byId(genders.data),
    seasonMap: byId(seasons.data),
    ageMap: byId(ages.data),
    typeMap: byId(types.data),
    loading: genders.isLoading || seasons.isLoading || ages.isLoading || types.isLoading,
    error: genders.error || seasons.error || ages.error || types.error,
  };
}
