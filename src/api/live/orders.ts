import { fetchAll, http } from "../http";
import type { ordersApi as demo } from "../mock/orders";
import { pageParams, toOrder, type OrderDto, type PagedDto } from "./adapters";

export const ordersApi: typeof demo = {
  async list(q) {
    const { data } = await http.get<PagedDto<OrderDto>>("/admin/orders", { params: { ...pageParams(q), status: q.status } });
    return { items: data.items.map(toOrder), total: data.total };
  },
  all: async () => (await fetchAll<OrderDto>("/admin/orders")).map(toOrder),
  async counts() {
    const { data } = await http.get<{ all: number; pending: number; paid: number; cancelled: number; failed: number }>("/admin/orders/counts");
    return { all: data.all, Pending: data.pending, Paid: data.paid, Cancelled: data.cancelled, Failed: data.failed };
  },
  markPaid: async (id) => toOrder((await http.post<OrderDto>(`/admin/orders/${id}/mark-paid`)).data),
  cancel: async (id) => toOrder((await http.post<OrderDto>(`/admin/orders/${id}/cancel`)).data),
};
