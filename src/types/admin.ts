// src/types/admin.ts
import { Role } from "./auth";

export type AdminStats = {
  totalRequests: number;
  totalUsers: number;
  requestsByStatus: {
    pending: number;
    in_progress: number;
    validated: number;
    rejected: number;
  };
  averageScore: number;
  validationRate: number; // % de demandes validées
  averageProcessingDays: number; // délai moyen en jours
  usersByRole: {
    company: number;
    evaluator: number;
    admin: number;
  };
  recentActivity: RecentActivity[];
  topCompanies: TopCompany[];
};

export type RecentActivity = {
  id: string;
  companyName: string;
  status: "pending" | "in_progress" | "validated" | "rejected";
  createdAt: string;
};

export type TopCompany = {
  companyName: string;
  requestCount: number;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  companyName?: string;
  createdAt: string;
};

export type ISORequirement = {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
};