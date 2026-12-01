const SITE = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "");

/** Saytdagi sahifa manzili. VITE_SITE_URL berilmagan bo'lsa — undefined (havola ko'rsatilmaydi). */
export function siteUrl(path = "/"): string | undefined {
  return SITE ? `${SITE}${path}` : undefined;
}
