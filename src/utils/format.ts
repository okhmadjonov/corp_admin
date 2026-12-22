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

const WEEKDAYS = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
const MONTHS = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];

/** "Seshanba, 1-dekabr" (brauzerlarda uz-UZ lokali to'liq emas — qo'lda) */
export function formatLongDate(date = new Date()): string {
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()}-${MONTHS[date.getMonth()]}`;
}

/** 0 bo'lsa "Tekin" */
export function formatProductPrice(value: number): string {
  return value === 0 ? "Tekin" : formatPrice(value);
}

/** "998901234567" -> "+998 90 123 45 67" */
export function formatPhone(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.length !== 12) return phone;
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Oylarda saqlangan yosh: 18 -> "1,5 yosh", 6 -> "6 oy" */
export function formatAgeMonths(months: number): string {
  if (months < 12) return `${months} oy`;
  const years = months / 12;
  return `${Number.isInteger(years) ? years : years.toFixed(1).replace(".", ",")} yosh`;
}

/** Yuqori chegara yo'q ("50+"): backend'da null, UI'da 1200 oy (100 yosh) va undan katta */
export const AGE_NO_LIMIT = 1200;

/** Yosh oralig'i: (36, 60) -> "3–5 yosh", (0, 12) -> "0–12 oy", (6, 24) -> "6 oy – 2 yosh", (600, 1200) -> "50+ yosh" */
export function formatAgeRange(min: number, max: number): string {
  if (max >= AGE_NO_LIMIT) return min % 12 === 0 && min >= 12 ? `${min / 12}+ yosh` : `${formatAgeMonths(min)} dan katta`;
  if (min % 12 === 0 && max % 12 === 0 && min >= 12) return `${min / 12}–${max / 12} yosh`;
  if (max <= 12) return `${min}–${max} oy`;
  return `${formatAgeMonths(min)} – ${formatAgeMonths(max)}`;
}
