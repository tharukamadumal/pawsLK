"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { UNAUTHORIZED_EVENT, api, clearToken, getToken, setToken } from "./api";

export type Role = "owner" | "provider" | "trainer" | "business" | "admin" | "guest";
export type SessionUser = { id: string; name: string; email: string; role: Role };

export type RegisterInput = {
  role: "owner" | "provider" | "trainer" | "business"; name: string; email: string; password: string; phone?: string; acceptTos: boolean;
  businessName?: string; providerType?: string; trainerKind?: "individual" | "company"; placeKind?: "clinic" | "shop"; city?: string; verificationDocs?: string;
};

type Session = { accessToken: string; user: SessionUser };
type Ctx = {
  user: SessionUser | null; ready: boolean; readOnly: boolean;
  login: (email: string, password: string, expect?: Role) => Promise<SessionUser>;
  register: (input: RegisterInput) => Promise<SessionUser>;
  guest: () => Promise<SessionUser>;
  logout: () => void;
};

const AuthContext = createContext<Ctx | null>(null);

export const homeFor = (role: Role) => ({ owner: "/owner", guest: "/owner", provider: "/provider", trainer: "/trainer", business: "/business", admin: "/admin" })[role];
const roleName: Record<Role, string> = { owner: "pet owner", provider: "care provider", trainer: "pet trainer", business: "clinic / shop", admin: "admin", guest: "guest" };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    if (!getToken()) { setReady(true); return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized); }
    api<SessionUser>("/auth/me").then(setUser).catch(() => clearToken()).finally(() => setReady(true));
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const start = useCallback((s: Session) => { setToken(s.accessToken); setUser(s.user); return s.user; }, []);

  const login = useCallback(async (email: string, password: string, expect?: Role) => {
    const s = await api<Session>("/auth/login", { method: "POST", body: { email, password } });
    // Each login tab only accepts its own account type.
    if (expect && s.user.role !== expect) throw new Error(`This is a ${roleName[s.user.role]} account. Please use the ${roleName[s.user.role]} tab.`);
    return start(s);
  }, [start]);

  const register = useCallback(async (input: RegisterInput) => start(await api<Session>("/auth/register", { method: "POST", body: input })), [start]);
  const guest = useCallback(async () => start(await api<Session>("/auth/guest", { method: "POST" })), [start]);
  const logout = useCallback(() => { clearToken(); setUser(null); }, []);

  const value = useMemo(() => ({ user, ready, readOnly: user?.role === "guest", login, register, guest, logout }), [user, ready, login, register, guest, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
