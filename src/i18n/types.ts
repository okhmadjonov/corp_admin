export const LANGS = ["uz", "uz-Cyrl", "ru", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** Bir matnning 4 tildagi ko'rinishi (backend'dagi ...Translate jadvallariga mos) */
export type LocalizedText = Record<Lang, string>;

export const LANG_LABELS: Record<Lang, { short: string; name: string }> = {
  uz: { short: "O'z", name: "O'zbekcha" },
  "uz-Cyrl": { short: "Ўз", name: "Ўзбекча" },
  ru: { short: "Ру", name: "Русский" },
  en: { short: "En", name: "English" },
};
