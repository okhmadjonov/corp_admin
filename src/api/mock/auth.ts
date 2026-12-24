/**
 * Backend'da: POST /api/v1/auth/login (X-App: admin), GET /api/v1/auth/me, POST /api/v1/auth/logout.
 * Hozircha demo: sessiya sessionStorage'da, foydalanuvchi demo bazadan.
 */
import { ADMIN_ROLES, type User } from "@/types/domain";
import { ApiError, db, delay, persist, userVm } from "./db";

const SESSION_KEY = "ds_admin_session";

export const authApi = {
  async login(phone: string, password: string): Promise<User> {
    const user = db().users.find((u) => u.phoneNumber === phone);
    if (!user || user.password !== password) {
      await delay(null, 500);
      throw new ApiError(401, "Telefon raqam yoki parol noto'g'ri");
    }
    if (!ADMIN_ROLES.includes(user.role)) throw new ApiError(403, "Sizda admin panelga kirish huquqi yo'q");
    if (!user.isActive) throw new ApiError(403, "Akkaunt bloklangan");
    sessionStorage.setItem(SESSION_KEY, user.id);
    return delay(userVm(user), 400);
  },

  /** Sahifa ochilganda sessiyani tiklash (backend'da: refresh cookie -> access token -> me) */
  async me(): Promise<User | null> {
    const id = sessionStorage.getItem(SESSION_KEY);
    const user = id ? db().users.find((u) => u.id === id) : undefined;
    if (!user || !ADMIN_ROLES.includes(user.role) || !user.isActive) return delay(null, 150);
    return delay(userVm(user), 150);
  },

  /** Joriy foydalanuvchi o'z parolini almashtiradi (backend'da boshqa sessiyalar yopiladi) */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const id = sessionStorage.getItem(SESSION_KEY);
    const user = id ? db().users.find((u) => u.id === id) : undefined;
    if (!user) throw new ApiError(401, "Sessiya tugagan, qayta kiring");
    await delay(null, 400);
    if (user.password !== currentPassword) throw new ApiError(400, "Joriy parol noto'g'ri");
    if (!/^(?=.*\d).{8,}$/.test(newPassword)) throw new ApiError(400, "Parol kamida 8 belgi va bitta raqamdan iborat bo'lsin");
    if (newPassword === currentPassword) throw new ApiError(400, "Yangi parol eskisidan farq qilsin");
    user.password = newPassword;
    persist();
  },

  async logout(): Promise<void> {
    sessionStorage.removeItem(SESSION_KEY);
    await delay(null, 100);
  },
};
