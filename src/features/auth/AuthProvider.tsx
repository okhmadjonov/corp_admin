import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/api/auth";
import { SESSION_EXPIRED } from "@/api/http";
import type { User } from "@/types/domain";
import { AuthContext } from "./AuthContext";

/**
 * Live: access token xotirada, refresh token httpOnly cookie'da (X-App: admin).
 * Demo: sessiya sessionStorage'da (api/mock/auth.ts).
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
    // refresh ham o'tmasa (sessiya tugagan / bloklangan) — login sahifasiga
    const onExpired = () => {
      qc.clear();
      setUser(null);
    };
    window.addEventListener(SESSION_EXPIRED, onExpired);
    return () => {
      cancelled = true;
      window.removeEventListener(SESSION_EXPIRED, onExpired);
    };
  }, [qc]);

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
