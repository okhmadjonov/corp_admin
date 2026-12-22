const SITE = ((import.meta.env.VITE_SITE_URL as string | undefined) || (import.meta.env.DEV ? "http://localhost:8000" : ""))
  .replace(/\/$/, "");

/** Saytdagi sahifa manzili. VITE_SITE_URL berilmagan bo'lsa — undefined (havola ko'rsatilmaydi). */
export function siteUrl(path = "/"): string | undefined {
  return SITE ? `${SITE}${path}` : undefined;
}
