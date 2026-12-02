// src/services/api.ts
import axios from "axios";
import { getToken } from "./secureStore";
import { mockLogin, mockSignup } from "./mockAuth";
import { LoginPayload, SignupPayload } from "../types/auth";

// ⚠️ Mettez EXPO_PUBLIC_USE_MOCK=true dans votre .env pour utiliser le mock
const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== "false";
const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Intercepteur : ajoute le token JWT à chaque requête
api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Service auth
export const authService = {
  login: async (payload: LoginPayload) => {
    if (USE_MOCK) return mockLogin(payload);
    const { data } = await api.post("/auth/login", payload);
    return data;
  },
  signup: async (payload: SignupPayload) => {
    if (USE_MOCK) return mockSignup(payload);
    const { data } = await api.post("/auth/signup", payload);
    return data;
  },
};