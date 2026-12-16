import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api/client.js";

const AuthContext = createContext(null);

function mapAuthResponse(d) {
  return {
    token: d.token,
    userId: d.userId,
    name: d.name,
    email: d.email,
    role: d.role,
    flatNo: d.flatNo,
    societyId: d.societyId,
    societyName: d.societyName,
    societyCode: d.societyCode,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("sh2_token");
    const storedUser = localStorage.getItem("sh2_user");
    if (token && storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed && parsed.societyId !== undefined) {
          setUser(parsed);
        } else {
          localStorage.removeItem("sh2_token");
          localStorage.removeItem("sh2_user");
        }
      } catch {
        localStorage.removeItem("sh2_token");
        localStorage.removeItem("sh2_user");
      }
    }
    setLoading(false);
  }, []);

  const persist = (userData) => {
    localStorage.setItem("sh2_token", userData.token);
    localStorage.setItem("sh2_user", JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    return persist(mapAuthResponse(res.data));
  };

  const registerSociety = async (data) => {
    const res = await authApi.registerSociety(data);
    return persist(mapAuthResponse(res.data));
  };

  const logout = () => {
    localStorage.removeItem("sh2_token");
    localStorage.removeItem("sh2_user");
    setUser(null);
  };

  const isAdmin = () => user?.role === "SOCIETY_ADMIN";
  const isMember = () => user?.role === "MEMBER";

  return (
    <AuthContext.Provider
      value={{ user, loading, login, registerSociety, logout, isAdmin, isMember }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
