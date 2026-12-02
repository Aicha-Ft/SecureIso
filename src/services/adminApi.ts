// src/services/adminApi.ts
import { api } from "./api";
import { mockAdmin } from "./mockAdmin";
import { AdminStats, AdminUser, ISORequirement } from "../types/admin";

const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== "false";

export const adminApi = {
  getStats: async (): Promise<AdminStats> => {
    if (USE_MOCK) return mockAdmin.getStats();
    const { data } = await api.get("/admin/stats");
    return data;
  },

  getUsers: async (): Promise<AdminUser[]> => {
    if (USE_MOCK) return mockAdmin.getUsers();
    const { data } = await api.get("/admin/users");
    return data;
  },

  getISORequirements: async (): Promise<ISORequirement[]> => {
    if (USE_MOCK) return mockAdmin.getISORequirements();
    const { data } = await api.get("/admin/referential");
    return data;
  },
};