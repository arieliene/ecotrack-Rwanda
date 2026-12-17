import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContextValue";
import api, { TOKEN_KEY } from "../services/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(sessionStorage.getItem(TOKEN_KEY)));

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    const onUnauthorized = () => {
      logout();
      if (active) setLoading(false);
    };
    window.addEventListener("ecotrack:unauthorized", onUnauthorized);

    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
      return () => {
        active = false;
        window.removeEventListener("ecotrack:unauthorized", onUnauthorized);
      };
    }

    api.get("/api/auth/me")
      .then(({ data }) => {
        if (active) setUser(data.data);
      })
      .catch(() => logout())
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      window.removeEventListener("ecotrack:unauthorized", onUnauthorized);
    };
  }, [logout]);

  const login = useCallback(async (credentials) => {
    const { data } = await api.post("/api/auth/login", credentials);
    sessionStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (formData) => {
    const { data } = await api.post("/api/auth/register", formData);
    return data.data;
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
