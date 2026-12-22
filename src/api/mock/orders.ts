/**
 * Buyurtmalar. Backend'da:
 * GET /api/v1/orders?status&search&page&size, GET /orders/{id}
 * POST /orders/{id}/mark-paid  (Payme/Click ulanguncha admin qo'lda; Purchase yozuvlarini yaratadi)
 * POST /orders/{id}/cancel
 */
import type { Order, OrderStatus, Paged, PageQuery } from "@/types/domain";
import { ApiError, contains, db, delay, newId, orderVm, paginate, persist } from "./db";

export interface OrderQuery extends PageQuery {
  status?: OrderStatus;
}

export const ordersApi = {
  list(q: OrderQuery): Promise<Paged<Order>> {
    const rows = db()
      .orders.map(orderVm)
      .filter((o) => (!q.status || o.status === q.status) && contains(`${o.number} ${o.userName} ${o.userPhone}`, q.q));
    return delay(paginate(rows, q.page, q.size));
  },

  all: (): Promise<Order[]> => delay(db().orders.map(orderVm), 200),

  counts(): Promise<Record<OrderStatus | "all", number>> {
    const o = db().orders;
    return delay(
      {
        all: o.length,
        Pending: o.filter((x) => x.status === "Pending").length,
        Paid: o.filter((x) => x.status === "Paid").length,
        Cancelled: o.filter((x) => x.status === "Cancelled").length,
        Failed: o.filter((x) => x.status === "Failed").length,
      },
      120,
    );
  },

  async markPaid(id: string): Promise<Order> {
    const d = db();
    const o = d.orders.find((x) => x.id === id);
    if (!o) throw new ApiError(404, "Buyurtma topilmadi");
    if (o.status !== "Pending") throw new ApiError(409, "Faqat to'lov kutilayotgan buyurtmani to'langan qilish mumkin");
    o.status = "Paid";
    o.paidAt = new Date().toISOString();
    for (const it of o.items) {
      if (!d.purchases.some((p) => p.userId === o.userId && p.productId === it.productId))
        d.purchases.unshift({ id: newId(), userId: o.userId, productId: it.productId, source: "Order", orderNumber: o.number, createdAt: o.paidAt });
    }
    persist();
    return delay(orderVm(o), 500);
  },

  async cancel(id: string): Promise<Order> {
    const o = db().orders.find((x) => x.id === id);
    if (!o) throw new ApiError(404, "Buyurtma topilmadi");
    if (o.status !== "Pending") throw new ApiError(409, "Faqat to'lov kutilayotgan buyurtmani bekor qilish mumkin");
    o.status = "Cancelled";
    persist();
    return delay(orderVm(o), 400);
  },
};
