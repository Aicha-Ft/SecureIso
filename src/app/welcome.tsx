// src/app/welcome.tsx
import React, { useEffect } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Building2, ClipboardCheck, ShieldCheck } from "lucide-react-native";
import { Screen } from "../components/ui/Screen";
import { AppText } from "../components/ui/AppText";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useTheme } from "../constants/theme";
import { useAuth } from "../contexts/AuthContext";

const ROLES = [
  {
    icon: Building2,
    title: "Entreprise",
    description: "Soumettez votre dossier et suivez l'avancement de votre pré-évaluation.",
    color: "#4C1D95",
  },
  {
    icon: ClipboardCheck,
    title: "Évaluateur",
    description: "Analysez les dossiers et générez des rapports assistés par IA.",
    color: "#F59E0B",
  },
  {
    icon: ShieldCheck,
    title: "Administrateur",
    description: "Gérez les utilisateurs, le référentiel et les statistiques.",
    color: "#10B981",
  },
];

export default function WelcomeScreen() {
  const { colors, spacing } = useTheme();
  const router = useRouter();
  const { user, loading } = useAuth();

  // Si déjà connecté → redirection automatique
  useEffect(() => {
    if (!loading && user) {
      if (user.role === "company") router.replace("/(company)");
      else if (user.role === "evaluator") router.replace("/(evaluator)");
      else router.replace("/(admin)/(tabs)");
    }
  }, [user, loading]);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Logo / Titre */}
        <View style={{ alignItems: "center", marginTop: spacing.xl, marginBottom: spacing.lg }}>
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: spacing.md,
            }}
          >
            <ShieldCheck size={40} color="#FFF" />
          </View>
          <AppText variant="title" style={{ textAlign: "center" }}>
            SecureISO AI
          </AppText>
          <AppText variant="body" color="secondary" style={{ textAlign: "center", marginTop: spacing.sm }}>
            Pré-évaluation ISO/IEC 27001 assistée par IA
          </AppText>
        </View>

        {/* Description */}
        <Card>
          <AppText variant="body" color="secondary" style={{ textAlign: "center" }}>
            Évaluez votre conformité en quelques minutes grâce à l'intelligence artificielle.
            Obtenez des recommandations concrètes pour améliorer votre sécurité.
          </AppText>
        </Card>

        {/* Rôles */}
        <AppText variant="subtitle" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
          Une plateforme pour tous
        </AppText>

        {ROLES.map((role, i) => {
          const Icon = role.icon;
          return (
            <Card key={i}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: `${role.color}20`,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: spacing.md,
                  }}
                >
                  <Icon size={22} color={role.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="body" style={{ fontWeight: "700" }}>{role.title}</AppText>
                  <AppText variant="caption" color="secondary" style={{ marginTop: 2 }}>
                    {role.description}
                  </AppText>
                </View>
              </View>
            </Card>
          );
        })}

        {/* Disclaimer */}
        <Card style={{ borderColor: colors.accent, backgroundColor: `${colors.accent}10` }}>
          <AppText variant="caption" style={{ color: colors.accent, fontWeight: "700", marginBottom: 4 }}>
            ⚠️ Important
          </AppText>
          <AppText variant="caption" color="secondary">
            SecureISO AI fournit une pré-évaluation indicative. Elle ne remplace pas un audit officiel
            et ne délivre aucune certification ISO/IEC 27001.
          </AppText>
        </Card>

        {/* Actions */}
        <View style={{ marginTop: spacing.md }}>
          <Button
            title="Se connecter"
            onPress={() => router.push("/(auth)/login")}
          />
          <View style={{ height: spacing.sm }} />
          <Button
            title="Créer un compte"
            variant="secondary"
            onPress={() => router.push("/(auth)/signup")}
          />
        </View>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({});