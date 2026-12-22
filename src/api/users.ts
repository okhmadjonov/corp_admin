/**
 * Foydalanuvchilar (faqat SuperAdmin). Backend'da:
 * GET /api/v1/users?role&search&page&size, POST /users (xodim), PUT /users/{id}
 */
import type { Paged, PageQuery, RoleName, User } from "@/types/domain";
import { ApiError, contains, db, delay, newId, paginate, persist, userVm } from "./mock/db";

export interface UserQuery extends PageQuery {
  role?: RoleName;
}

export interface UserCreateInput {
  phoneNumber: string;
  fullName: string;
  password: string;
  role: RoleName;
}

export interface UserUpdateInput {
  fullName: string;
  role: RoleName;
  isActive: boolean;
  password?: string;
}

const PASSWORD = /^(?=.*\d).{8,}$/;

export const usersApi = {
  list(q: UserQuery): Promise<Paged<User>> {
    const rows = db()
      .users.filter((u) => (!q.role || u.role === q.role) && contains(`${u.fullName} ${u.phoneNumber}`, q.q))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(userVm);
    return delay(paginate(rows, q.page, q.size));
  },

  /** Tanlash oynasi uchun (xaridorlar) */
  customers: (): Promise<User[]> => delay(db().users.filter((u) => u.role === "Customer").map(userVm), 150),

  async create(input: UserCreateInput): Promise<User> {
    if (!/^998\d{9}$/.test(input.phoneNumber)) throw new ApiError(400, "Telefon raqam 998XXXXXXXXX ko'rinishida bo'lsin");
    if (!PASSWORD.test(input.password)) throw new ApiError(400, "Parol kamida 8 belgi va bitta raqamdan iborat bo'lsin");
    if (db().users.some((u) => u.phoneNumber === input.phoneNumber)) throw new ApiError(409, "Bu raqam bilan foydalanuvchi bor");
    const row = {
      id: newId(),
      ...input,
      isActive: true,
      preferredLanguage: "uz" as const,
      createdAt: new Date().toISOString(),
    };
    db().users.unshift(row);
    persist();
    return delay(userVm(row), 500);
  },

  async update(id: string, input: UserUpdateInput, currentUserId: string): Promise<User> {
    const u = db().users.find((x) => x.id === id);
    if (!u) throw new ApiError(404, "Foydalanuvchi topilmadi");
    if (id === currentUserId && (input.role !== u.role || !input.isActive))
      throw new ApiError(409, "O'zingizning rolingizni o'zgartira yoki o'zingizni bloklay olmaysiz");
    if (input.password && !PASSWORD.test(input.password)) throw new ApiError(400, "Parol kamida 8 belgi va bitta raqamdan iborat bo'lsin");
    u.fullName = input.fullName;
    u.role = input.role;
    u.isActive = input.isActive;
    if (input.password) u.password = input.password;
    persist();
    return delay(userVm(u), 400);
  },
};
