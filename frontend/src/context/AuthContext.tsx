"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import * as api from "@/lib/api";
import { ROLE_COOKIE, TOKEN_COOKIE } from "@/lib/api";
import type { Usuario } from "@/types";
import { roleHome } from "@/lib/utils";

interface AuthContextValue {
  user: Usuario | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Usuario>;
  register: (payload: {
    nombre: string;
    email: string;
    password: string;
    rol: "docente" | "estudiante";
  }) => Promise<Usuario>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refresh = useCallback(async () => {
    const token = Cookies.get(TOKEN_COOKIE);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      // api.getMe() ya normaliza el rol a minúsculas internamente
      const me = await api.getMe();
      setUser(me);
      // Guardar el rol ya normalizado en la cookie para el middleware
      Cookies.set(ROLE_COOKIE, me.rol, { expires: 7, sameSite: "lax" });
    } catch {
      Cookies.remove(TOKEN_COOKIE);
      Cookies.remove(ROLE_COOKIE);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    // api.login() normaliza el rol del usuario a minúsculas internamente
    const res = await api.login(email, password);
    Cookies.set(TOKEN_COOKIE, res.token, { expires: 7, sameSite: "lax" });
    // Guardar el rol normalizado (minúsculas) para que el middleware funcione
    Cookies.set(ROLE_COOKIE, res.user.rol, { expires: 7, sameSite: "lax" });
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(
    async (payload: {
      nombre: string;
      email: string;
      password: string;
      rol: "docente" | "estudiante";
    }) => {
      // api.register() normaliza el rol del usuario a minúsculas internamente
      const res = await api.register(payload);
      Cookies.set(TOKEN_COOKIE, res.token, { expires: 7, sameSite: "lax" });
      // Guardar el rol normalizado (minúsculas) para que el middleware funcione
      Cookies.set(ROLE_COOKIE, res.user.rol, { expires: 7, sameSite: "lax" });
      setUser(res.user);
      return res.user;
    },
    [],
  );

  const logout = useCallback(() => {
    Cookies.remove(TOKEN_COOKIE);
    Cookies.remove(ROLE_COOKIE);
    setUser(null);
    router.push("/login");
  }, [router]);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}

export { roleHome };
