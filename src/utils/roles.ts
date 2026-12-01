import type { RoleName } from "@/types/auth";

export const ROLE_LABELS: Record<RoleName, string> = {
  super_admin: "Super admin",
  operator: "Operator",
  user: "Foydalanuvchi",
};

export const ROLE_DESCRIPTIONS: Record<RoleName, string> = {
  super_admin: "Hamma narsa, shu jumladan foydalanuvchilarni boshqarish",
  operator: "Katalog: kiyimlar, patternlar, kategoriyalar",
  user: "Faqat sayt (admin panelga kira olmaydi)",
};

export const ROLE_NAMES: RoleName[] = ["super_admin", "operator", "user"];
