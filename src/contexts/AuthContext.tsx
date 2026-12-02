// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { User, LoginPayload, SignupPayload } from "../types/auth";
import { authService } from "../services/api";
import { saveSession, getUser, clearSession } from "../services/secureStore";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Au démarrage : restaure la session si un user est stocké
  useEffect(() => {
    const restore = async () => {
      const storedUser = await getUser();
      if (storedUser) setUser(storedUser);
      setLoading(false);
    };
    restore();
  }, []);

  const login = async (payload: LoginPayload) => {
    const { token, user } = await authService.login(payload);
    await saveSession(token, user);
    setUser(user);
  };

  const signup = async (payload: SignupPayload) => {
    const { token, user } = await authService.signup(payload);
    await saveSession(token, user);
    setUser(user);
  };

  const logout = async () => {
    await clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans un AuthProvider");
  return ctx;
};