import { createContext, useContext, useState, useEffect } from "react";
import api from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(() => {
    const raw = localStorage.getItem("role");
    return raw ? String(raw).toLowerCase() : null;
  });
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      localStorage.removeItem("user");
      return null;
    }
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  useEffect(() => {
    if (role) {
      localStorage.setItem("role", String(role).toLowerCase());
    } else {
      localStorage.removeItem("role");
    }
  }, [role]);

  useEffect(() => {
    const syncFromStorage = () => {
      const nextToken = localStorage.getItem("token");
      const nextRoleRaw = localStorage.getItem("role");
      const nextRole = nextRoleRaw ? String(nextRoleRaw).toLowerCase() : null;
      const rawUser = localStorage.getItem("user");

      let nextUser = null;
      if (rawUser) {
        try {
          nextUser = JSON.parse(rawUser);
        } catch {
          localStorage.removeItem("user");
        }
      }

      setToken(nextToken);
      setRole(nextRole);
      setUser(nextUser);
    };

    window.addEventListener("storage", syncFromStorage);
    return () => window.removeEventListener("storage", syncFromStorage);
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  const login = async (username, password) => {
    const res = await api.post("/auth/login", { username, password });
    setToken(res.data.token);
    setRole(String(res.data.role || "").toLowerCase());
    setUser(res.data.user || null);
    return res.data;
  };

  const register = async (data) => {
    const res = await api.post("/auth/register", data);
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setRole(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        role,
        user,
        login,
        register,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
