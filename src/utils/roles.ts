import type { RoleName } from "@/types/domain";

export const ROLE_LABELS: Record<RoleName, string> = {
  SuperAdmin: "Super admin",
  Operator: "Operator",
  Customer: "Xaridor",
};

export const ROLE_DESCRIPTIONS: Record<RoleName, string> = {
  SuperAdmin: "Hamma narsa, shu jumladan foydalanuvchilarni boshqarish",
  Operator: "Katalog, buyurtmalar va xaridlar",
  Customer: "Faqat sayt (admin panelga kira olmaydi)",
};

export const ROLE_NAMES: RoleName[] = ["SuperAdmin", "Operator", "Customer"];
