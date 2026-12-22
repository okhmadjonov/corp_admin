import { missingLangs } from "@/i18n/text";
import type { Product } from "@/types/domain";

export const mainImage = (p: Pick<Product, "images">) => (p.images.find((i) => i.isMain) ?? p.images[0])?.path;

/** Nom va tavsifda to'ldirilmagan tillar */
export function productMissingLangs(p: Pick<Product, "name" | "description" | "missingLangs">) {
  if (p.missingLangs) return p.missingLangs;
  return [...new Set([...missingLangs(p.name), ...missingLangs(p.description)])];
}
