import { ApiError } from "@/api/mock/db";

export function getErrorMessage(err: unknown, fallback = "Xatolik yuz berdi"): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof TypeError && /fetch|network/i.test(err.message)) return "Serverga ulanib bo'lmadi";
  return fallback;
}
