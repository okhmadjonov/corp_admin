import { toCyrillic } from "./translit";
import { LANGS, type LocalizedText } from "./types";

/** Admin panel o'zbek (lotin) tilida: ro'yxatlarda nom shu tildan olinadi */
export const uz = (t: LocalizedText | undefined) => t?.uz || t?.ru || t?.en || "—";

export const emptyText = (): LocalizedText => ({ uz: "", "uz-Cyrl": "", ru: "", en: "" });

/** To'ldirilmagan tillar */
export const missingLangs = (t: LocalizedText) => LANGS.filter((l) => !t[l].trim());

/** uz-Cyrl bo'sh bo'lsa lotindan avtomatik */
export const withCyrillic = (t: LocalizedText): LocalizedText => ({
  ...t,
  "uz-Cyrl": t["uz-Cyrl"].trim() || toCyrillic(t.uz),
});

/** Lotin nomdan slug: "Ko'k abaya" -> "kok-abaya" */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ʻʼ‘’'`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
