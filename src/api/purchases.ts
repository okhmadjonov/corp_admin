/**
 * Xaridlar (yuklab olish huquqi). Backend'da:
 * GET /api/v1/purchases?source&search&page&size
 * POST /api/v1/purchases  { userId, productId }  -> Source = AdminGrant
 * DELETE /api/v1/purchases/{id}  (faqat AdminGrant)
 */
import type { Paged, PageQuery, Purchase, PurchaseSource } from "@/types/domain";
import { ApiError, contains, db, delay, newId, paginate, persist, purchaseVm } from "./mock/db";

export interface PurchaseQuery extends PageQuery {
  source?: PurchaseSource;
  userId?: string;
}

export const purchasesApi = {
  list(q: PurchaseQuery): Promise<Paged<Purchase>> {
    const rows = db()
      .purchases.map(purchaseVm)
      .filter(
        (p) =>
          (!q.source || p.source === q.source) &&
          (!q.userId || p.userId === q.userId) &&
          contains(`${p.userName} ${p.userPhone} ${p.productName}`, q.q),
      );
    return delay(paginate(rows, q.page, q.size));
  },

  async grant(userId: string, productId: string): Promise<Purchase> {
    const d = db();
    if (d.purchases.some((p) => p.userId === userId && p.productId === productId))
      throw new ApiError(409, "Bu foydalanuvchida shu lekalo allaqachon bor");
    const row = { id: newId(), userId, productId, source: "AdminGrant" as const, orderNumber: null, createdAt: new Date().toISOString() };
    d.purchases.unshift(row);
    persist();
    return delay(purchaseVm(row), 400);
  },

  async revoke(id: string): Promise<void> {
    const d = db();
    const row = d.purchases.find((p) => p.id === id);
    if (!row) throw new ApiError(404, "Xarid topilmadi");
    if (row.source !== "AdminGrant") throw new ApiError(409, "Faqat admin bergan huquqni olib tashlash mumkin");
    d.purchases = d.purchases.filter((p) => p.id !== id);
    persist();
    await delay(null);
  },
};
