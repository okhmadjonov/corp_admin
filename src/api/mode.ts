/**
 * Ish rejimi:
 * - live — backend (VITE_API_URL) javob beradi, hamma ma'lumot serverdan;
 * - demo — backend topilmadi (yoki VITE_DEMO=true): soxta ma'lumotlar brauzerda (localStorage).
 * Rejim sahifa ochilganda bir marta aniqlanadi (main.tsx), sessiya davomida o'zgarmaydi.
 */
export type ApiMode = "live" | "demo";

export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8001").replace(/\/$/, "");

let mode: ApiMode = "demo";

export const getMode = () => mode;
export const isDemo = () => mode === "demo";

export async function detectMode(timeoutMs = 2500): Promise<ApiMode> {
  if (import.meta.env.VITE_DEMO === "true") return (mode = "demo");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}/health`, { signal: ctrl.signal, cache: "no-store" });
    mode = res.ok ? "live" : "demo";
  } catch {
    mode = "demo";
  } finally {
    clearTimeout(timer);
  }
  return mode;
}

/** Rejimga qarab demo yoki live amalga yo'naltiradi (ikkalasi bir xil interfeysda) */
export function choose<T extends object>(demo: T, live: T): T {
  return new Proxy({} as T, {
    get: (_, key) => (isDemo() ? demo : live)[key as keyof T],
  });
}

/** Backend'dagi nisbiy rasm manzili ("/static/...") → to'liq URL */
export const fileUrl = (path?: string | null) => (!path ? null : /^(https?:|data:|blob:)/.test(path) ? path : `${API_URL}${path}`);
