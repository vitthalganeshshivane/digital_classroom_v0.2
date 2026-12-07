import React, { createContext, useContext, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  const saveAuth = ({ token: nextToken, user: nextUser }) => {
    if (nextToken) {
      localStorage.setItem("token", nextToken);
      setToken(nextToken);
    }
    if (nextUser) {
      localStorage.setItem("user", JSON.stringify(nextUser));
      if (nextUser.teacherId) {
        localStorage.setItem("teacherId", nextUser.teacherId);
      } else if (nextUser.userType === "teacher" && nextUser.id) {
        localStorage.setItem("teacherId", nextUser.id);
      }
      setUser(nextUser);
    }
  };

  const clearAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("teacherId");
    setToken(null);
    setUser(null);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore network errors on logout; still clear local session
    } finally {
      clearAuth();
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, token, saveAuth, clearAuth, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
