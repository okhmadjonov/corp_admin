import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/api/auth";
import type { User } from "@/types/domain";
import { AuthContext } from "./AuthContext";

/**
 * Backend ulanganda: access token xotirada, refresh token httpOnly cookie'da (X-App: admin).
 * Hozircha demo sessiya (api/auth.ts).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    authApi
      .me()
      .then((me) => !cancelled && setUser(me))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (phone: string, password: string) => {
    setUser(await authApi.login(phone, password));
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    qc.clear(); // keyingi foydalanuvchi eski ma'lumotni ko'rmasin
    setUser(null);
  }, [qc]);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
