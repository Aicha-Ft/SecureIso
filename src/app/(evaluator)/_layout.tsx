// src/app/(evaluator)/_layout.tsx
import React, { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { TouchableOpacity, View, StyleSheet, ActivityIndicator } from "react-native";
import { LogOut } from "lucide-react-native";
import { useTheme } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";

export default function EvaluatorLayout() {
  const { user, logout, loading } = useAuth();
  const { colors, spacing } = useTheme();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/(auth)/login");
    } else if (user.role !== "evaluator") {
      router.replace("/");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!user || user.role !== "evaluator") return null;

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.textPrimary,
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: "700" },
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
      <Stack.Screen name="index" options={{ title: "Espace Évaluateur" }} />
      <Stack.Screen name="request/[id]" options={{ title: "Dossier" }} />
      <Stack.Screen name="results/[id]" options={{ title: "Résultats de l'analyse" }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});