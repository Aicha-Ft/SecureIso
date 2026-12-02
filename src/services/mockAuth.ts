// src/services/mockAuth.ts
import { AuthResponse, LoginPayload, SignupPayload, User } from "../types/auth";

// Comptes de test (mot de passe : 123456)
const MOCK_USERS: (User & { password: string })[] = [
  {
    id: "1",
    email: "company@test.com",
    password: "123456",
    name: "Jean Dupont",
    role: "company",
    companyName: "Acme Corp",
  },
  {
    id: "2",
    email: "evaluator@test.com",
    password: "123456",
    name: "Marie Curie",
    role: "evaluator",
  },
  {
    id: "3",
    email: "admin@test.com",
    password: "123456",
    name: "Admin SecureISO",
    role: "admin",
  },
];

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const mockLogin = async (payload: LoginPayload): Promise<AuthResponse> => {
  await delay(800); // Simulation réseau

  const found = MOCK_USERS.find(
    (u) => u.email.toLowerCase() === payload.email.toLowerCase() && u.password === payload.password
  );

  if (!found) {
    throw new Error("Email ou mot de passe incorrect.");
  }

  const { password, ...user } = found;
  return { token: `mock-token-${user.id}`, user };
};

export const mockSignup = async (payload: SignupPayload): Promise<AuthResponse> => {
  await delay(800);

  const exists = MOCK_USERS.find((u) => u.email.toLowerCase() === payload.email.toLowerCase());
  if (exists) {
    throw new Error("Un compte existe déjà avec cet email.");
  }

  const newUser: User & { password: string } = {
    id: String(MOCK_USERS.length + 1),
    email: payload.email,
    password: payload.password,
    name: payload.name,
    role: payload.role,
    companyName: payload.companyName,
  };

  MOCK_USERS.push(newUser);

  const { password, ...user } = newUser;
  return { token: `mock-token-${user.id}`, user };
};