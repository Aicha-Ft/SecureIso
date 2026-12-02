// src/app/(auth)/signup.tsx
import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { Card } from "../../components/ui/Card";
import { AppText } from "../../components/ui/AppText";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useTheme } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";

type FormErrors = {
  name?: string;
  email?: string;
  password?: string;
  companyName?: string;
};

export default function SignupScreen() {
  const { colors, spacing } = useTheme();
  const router = useRouter();
  const { signup } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState<"company" | "evaluator" | "admin">("company");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!name.trim()) newErrors.name = "Le nom est requis.";
    if (!email.trim()) newErrors.email = "L'email est requis.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Email invalide.";
    if (!password) newErrors.password = "Le mot de passe est requis.";
    else if (password.length < 6) newErrors.password = "6 caractères minimum.";
    if (role === "company" && !companyName.trim()) newErrors.companyName = "Le nom de l'entreprise est requis.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signup({ name, email, password, role, companyName });
      router.replace("/"); // index.tsx redirigera selon le rôle
    } catch (e: any) {
      Alert.alert("Erreur", e.message || "Impossible de créer le compte.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <AppText variant="title" style={{ marginBottom: spacing.sm }}>
          Créer votre compte
        </AppText>
        <AppText variant="body" color="secondary" style={{ marginBottom: spacing.lg }}>
          Rejoignez SecureISO AI.
        </AppText>

        <Card>
          <Input label="Nom complet" placeholder="Iso-Team" value={name} onChangeText={setName} error={errors.name} />
          <Input
            label="Email"
            placeholder="ex: Iso-Team@test.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
          />
          <Input
            label="Mot de passe"
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />

          {/* Choix du rôle */}
          <AppText variant="body" style={{ marginBottom: 6 }}>Je suis :</AppText>
          <View style={{ flexDirection: "row", marginBottom: spacing.md, gap: 8 }}>
            {(["company", "evaluator", "admin"] as const).map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setRole(r)}
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: role === r ? colors.primary : colors.border,
                  backgroundColor: role === r ? colors.secondaryButton : "transparent",
                  alignItems: "center",
                }}
              >
                <AppText variant="caption" style={{ color: role === r ? colors.primary : colors.textSecondary }}>
                  {r === "company" ? "Entreprise" : r === "evaluator" ? "Évaluateur" : "Admin"}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>

          {role === "company" && (
            <Input
              label="Nom de l'entreprise"
              placeholder="SecureISO"
              value={companyName}
              onChangeText={setCompanyName}
              error={errors.companyName}
            />
          )}

          <Button title="Créer mon compte" onPress={handleSignup} loading={loading} />

          <TouchableOpacity
            onPress={() => router.back()}
            style={{ marginTop: spacing.md, alignItems: "center" }}
          >
            <AppText variant="body" color="secondary">
              Déjà un compte ?{" "}
              <AppText variant="body" style={{ color: colors.primary, fontWeight: "700" }}>
                Se connecter
              </AppText>
            </AppText>
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({});