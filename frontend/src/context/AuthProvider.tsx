import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi, TOKEN_KEY } from "../api";
import type { AuthUser } from "../types";
import { AuthContext } from "./auth-context";

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(() => !!localStorage.getItem(TOKEN_KEY));

  // Refresh хийхэд token-оор өөрийн мэдээллийг API-аас дахин уншина
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    let alive = true;
    authApi
      .me()
      .then((u) => alive && setUser(u))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY); // client мэдээллийг цэвэрлэнэ
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
