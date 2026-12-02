// src/app/index.tsx
import { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../constants/theme";

export default function IndexScreen() {
  const { user, loading } = useAuth();
  const { colors } = useTheme();

  useEffect(() => {
    if (loading) return;

    // 1. Si connecté → redirige selon le rôle
    if (user) {
      if (user.role === "company") router.replace("/(company)");
      else if (user.role === "evaluator") router.replace("/(evaluator)");
      else router.replace("/(admin)/(tabs)");
      return;
    }

    // 2. Sinon → TOUJOURS l'écran d'accueil public
    // C'est welcome.tsx qui gérera le reste (login/signup)
    router.replace("/welcome");
  }, [user, loading]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});