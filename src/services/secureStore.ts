// src/services/secureStore.ts
import * as SecureStore from "expo-secure-store";
import { User } from "../types/auth";

const TOKEN_KEY = "secureiso_token";
const USER_KEY = "secureiso_user";

export const saveSession = async (token: string, user: User) => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
};

export const getToken = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync(TOKEN_KEY);
};

export const getUser = async (): Promise<User | null> => {
  const userStr = await SecureStore.getItemAsync(USER_KEY);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr) as User;
  } catch {
    return null;
  }
};

export const clearSession = async () => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
};