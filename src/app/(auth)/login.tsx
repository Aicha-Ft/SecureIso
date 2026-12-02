// src/app/(auth)/login.tsx
import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppText } from "../../components/ui/AppText";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useTheme } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";

export default function LoginScreen() {
  const { colors, spacing } = useTheme();
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await login({ email, password });
      router.replace("/"); // index.tsx redirigera selon le rôle
    } catch (e: any) {
      setError(e.message || "Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.center}>
        <AppText variant="title" style={{ marginBottom: spacing.sm }}>
          Bienvenue sur SecureISO AI
        </AppText>
        <AppText variant="body" color="secondary" style={{ marginBottom: spacing.lg, textAlign: "center" }}>
          Votre espace de connexion sécurisé.
        </AppText>

        <Card>
          <Input
            label="Email"
            placeholder="company@test.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <Input
            label="Mot de passe"
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            error={error}
          />

          <Button title="Se connecter" onPress={handleLogin} loading={loading} />

          <TouchableOpacity
            onPress={() => router.push("/(auth)/signup")}
            style={{ marginTop: spacing.md, alignItems: "center" }}
          >
            <AppText variant="body" color="secondary">
              Pas encore de compte ?{" "}
              <AppText variant="body" style={{ color: colors.primary, fontWeight: "700" }}>
                S'inscrire
              </AppText>
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => Alert.alert("Comptes de test", "company@test.com / evaluator@test.com / admin@test.com\nMot de passe : 123456")}
            style={{ marginTop: spacing.sm, alignItems: "center" }}
          >
            <AppText variant="caption" color="secondary">💡 Comptes de test</AppText>
          </TouchableOpacity>
        </Card>

        <AppText variant="caption" color="secondary" style={{ marginTop: spacing.lg, textAlign: "center" }}>
          ⚠️ Pré-évaluation ISO/IEC 27001. Aucune certification officielle.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center" },
});