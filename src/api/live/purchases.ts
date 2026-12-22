import { http } from "../http";
import type { purchasesApi as demo } from "../mock/purchases";
import { pageParams, toPurchase, type PagedDto, type PurchaseDto } from "./adapters";

export const purchasesApi: typeof demo = {
  async list(q) {
    const { data } = await http.get<PagedDto<PurchaseDto>>("/admin/purchases", {
      params: { ...pageParams(q), source: q.source, userId: q.userId },
    });
    return { items: data.items.map(toPurchase), total: data.total };
  },
  grant: async (userId, productId) => toPurchase((await http.post<PurchaseDto>("/admin/purchases", { userId, productId })).data),
  revoke: async (id) => {
    await http.delete(`/admin/purchases/${id}`);
  },
};
