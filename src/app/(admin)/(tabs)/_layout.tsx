// src/app/(admin)/(tabs)/_layout.tsx
import React from "react";
import { Tabs } from "expo-router";
import { TouchableOpacity } from "react-native";
import { LayoutDashboard, Users, BookOpen, LogOut } from "lucide-react-native";
import { useTheme } from "../../../constants/theme";
import { useAuth } from "../../../contexts/AuthContext";

export default function AdminTabsLayout() {
  const { colors, spacing } = useTheme();
  const { logout } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.textPrimary,
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: "700" },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        // 👇 Bouton déconnexion dans le header, visible sur les 3 onglets
        headerRight: () => (
          <TouchableOpacity
            onPress={logout}
            style={{
              padding: spacing.sm,
              backgroundColor: colors.secondaryButton,
              borderRadius: 8,
              marginRight: spacing.sm,
            }}
          >
            <LogOut size={18} color={colors.primary} />
          </TouchableOpacity>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="users"
        options={{
          title: "Utilisateurs",
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="referential"
        options={{
          title: "Référentiel",
          tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}