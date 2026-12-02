// src/types/auth.ts
export type Role = "company" | "evaluator" | "admin";

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  companyName?: string; // Seulement pour les company
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type SignupPayload = {
  email: string;
  password: string;
  name: string;
  role: Role;
  companyName?: string;
};