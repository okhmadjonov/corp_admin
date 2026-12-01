export function formatPrice(value: string | number): string {
  return `${Number(value).toLocaleString("ru-RU")} so'm`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("ru-RU");
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ru-RU");
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "3 daqiqa oldin", "kecha", aks holda sana */
export function formatRelative(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "hozirgina";
  if (diff < 3600) return `${Math.floor(diff / 60)} daqiqa oldin`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} soat oldin`;
  if (diff < 172800) return "kecha";
  if (diff < 604800) return `${Math.floor(diff / 86400)} kun oldin`;
  return formatDate(iso);
}

/** Variantlar narxlari oralig'i: "120 000 – 180 000 so'm" */
export function formatPriceRange(prices: (string | number)[]): string | null {
  if (prices.length === 0) return null;
  const nums = prices.map(Number);
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  return min === max
    ? formatPrice(min)
    : `${min.toLocaleString("ru-RU")} – ${max.toLocaleString("ru-RU")} so'm`;
}

const WEEKDAYS = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
const MONTHS = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];

/** "Seshanba, 1-dekabr" (brauzerlarda uz-UZ lokali to'liq emas — qo'lda) */
export function formatLongDate(date = new Date()): string {
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()}-${MONTHS[date.getMonth()]}`;
}
