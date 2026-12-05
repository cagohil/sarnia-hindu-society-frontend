import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getToken, onUnauthorized, setToken } from "../lib/api";

const AuthContext = createContext(null);

export const MANAGEABLE_ROLES = { superadmin: ["admin", "user"], admin: ["user"], user: [] };
export const ROLE_LABELS = { superadmin: "Super Admin", admin: "Admin", user: "User" };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(getToken() ? "loading" : "anonymous");

  const logout = useCallback(async ({ silent = false } = {}) => {
    if (!silent && getToken()) {
      await api.post("/auth/logout").catch(() => {});
    }
    setToken(null);
    setUser(null);
    setStatus("anonymous");
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setStatus("anonymous");
      return null;
    }
    try {
      const me = await api.get("/auth/me");
      setUser(me);
      setStatus("authenticated");
      return me;
    } catch {
      setToken(null);
      setUser(null);
      setStatus("anonymous");
      return null;
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => onUnauthorized(() => logout({ silent: true })), [logout]);

  const login = useCallback(async (email, password) => {
    const result = await api.post("/auth/login", { email, password }, { auth: false });
    setToken(result.token);
    setUser(result.user);
    setStatus("authenticated");
    return result.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      isSuperAdmin: user?.role === "superadmin",
      // Roles this person may create/edit: Super Admin -> admin + user, Admin -> user, User -> none.
      manageableRoles: MANAGEABLE_ROLES[user?.role] ?? [],
      // The Super Admin can do everything, whatever list the server sends.
      can: (permission) => Boolean(user && (user.role === "superadmin" || user.permissions?.includes(permission))),
      login,
      logout,
      refresh,
      setUser,
    }),
    [user, status, login, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
