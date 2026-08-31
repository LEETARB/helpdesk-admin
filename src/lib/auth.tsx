import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api, getToken, setToken } from "./api";
import { User } from "./types";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}
const Ctx = createContext<AuthCtx>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (getToken()) {
        try {
          setUser((await api.get<User>("/api/auth/me")).data);
        } catch {
          setToken(null);
        }
      }
      setLoading(false);
    })();
  }, []);

  async function login(username: string, password: string) {
    const { data } = await api.post<{ access_token: string; user: User }>("/api/auth/login", { username, password });
    if (data.user.role !== "ADMIN" && data.user.role !== "IT_MANAGER") {
      throw new Error("This portal is for administrators only.");
    }
    setToken(data.access_token);
    setUser(data.user);
  }

  function logout() {
    api.post("/api/auth/logout").catch(() => undefined);
    setToken(null);
    setUser(null);
  }

  return <Ctx.Provider value={{ user, loading, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
