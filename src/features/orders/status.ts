import type { BadgeTone } from "@/components/Badge/Badge";
import type { OrderStatus, PurchaseSource } from "@/types/domain";

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  Pending: { label: "To'lov kutilmoqda", tone: "warning" },
  Paid: { label: "To'langan", tone: "success" },
  Cancelled: { label: "Bekor qilingan", tone: "neutral" },
  Failed: { label: "To'lov o'tmadi", tone: "danger" },
};

export const PURCHASE_SOURCE: Record<PurchaseSource, { label: string; tone: BadgeTone }> = {
  Free: { label: "Tekin", tone: "primary" },
  Order: { label: "Buyurtma", tone: "success" },
  AdminGrant: { label: "Admin sovg'asi", tone: "violet" },
};
