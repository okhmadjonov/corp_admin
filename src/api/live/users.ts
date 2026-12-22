import { fetchAll, http } from "../http";
import type { usersApi as demo } from "../mock/users";
import { pageParams, toUser, type PagedDto, type UserDto } from "./adapters";

export const usersApi: typeof demo = {
  async list(q) {
    const { data } = await http.get<PagedDto<UserDto>>("/admin/users", { params: { ...pageParams(q), role: q.role } });
    return { items: data.items.map(toUser), total: data.total };
  },
  customers: async () => (await fetchAll<UserDto>("/admin/users", { role: "Customer" })).map(toUser),
  create: async (input) => toUser((await http.post<UserDto>("/admin/users", input)).data),
  async update(id, input) {
    const { data } = await http.put<UserDto>(`/admin/users/${id}`, { fullName: input.fullName, role: input.role, isActive: input.isActive });
    if (input.password) await http.post(`/admin/users/${id}/reset-password`, { newPassword: input.password });
    return toUser(data);
  },
};
