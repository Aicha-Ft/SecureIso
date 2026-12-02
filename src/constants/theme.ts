// src/constants/theme.ts
import { useColorScheme } from "react-native";

// --- Types des couleurs ---
export type ThemeColors = {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  secondaryButton: string; // Bouton secondaire / Tag
  textPrimary: string;
  textSecondary: string;
  border: string;
  accent: string; // Badge / Notification
  success: string;
  error: string;
};

// --- Palette Claire ---
export const LightColors: ThemeColors = {
  background: "#FFFFFF",
  surface: "#F8F7FC",
  primary: "#4C1D95",
  secondary: "#C4B5FD",
  secondaryButton: "#EDE9FE",
  textPrimary: "#1E1B4B",
  textSecondary: "#6B7280",
  border: "#DDD6FE",
  accent: "#F59E0B",
  success: "#10B981",
  error: "#EF4444",
};

// --- Palette Sombre ---
export const DarkColors: ThemeColors = {
  background: "#0F0B1A",
  surface: "#1B142C",
  primary: "#A78BFA",
  secondary: "#4C1D95",
  secondaryButton: "#2E2448", // Adapté pour le dark mode (fond des tags)
  textPrimary: "#F8F7FC",
  textSecondary: "#A1A1AA",
  border: "#2E2448",
  accent: "#FBBF24",
  success: "#34D399",
  error: "#F87171",
};

// --- Espacements et Rayons (pour la cohérence) ---
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
};

// --- Hook principal ---
export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const colors = isDark ? DarkColors : LightColors;

  return {
    colors,
    isDark,
    spacing: Spacing,
    radius: Radius,
  };
}