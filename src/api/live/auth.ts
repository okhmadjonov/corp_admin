import { ApiError } from "../errors";
import { http, refreshAccessToken, setAccessToken } from "../http";
import type { authApi as demo } from "../mock/auth";
import { ADMIN_ROLES } from "@/types/domain";
import { toUser, type UserDto } from "./adapters";

interface AuthResultDto {
  accessToken: string;
  user: UserDto & { roles: string[] };
}

export const authApi: typeof demo = {
  async login(phone, password) {
    const { data } = await http.post<AuthResultDto>("/auth/login", { phoneNumber: phone, password });
    setAccessToken(data.accessToken);
    return toUser(data.user);
  },

  /** Sahifa ochilganda: refresh cookie → access token → me */
  async me() {
    if (!(await refreshAccessToken())) return null;
    const { data } = await http.get<UserDto>("/auth/me");
    if (!ADMIN_ROLES.includes(data.role) || !data.isActive) {
      setAccessToken(null);
      return null;
    }
    return toUser(data);
  },

  async changePassword(currentPassword, newPassword) {
    await http.post("/auth/change-password", { currentPassword, newPassword });
  },

  async logout() {
    try {
      await http.post("/auth/logout");
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
    } finally {
      setAccessToken(null);
    }
  },
};
