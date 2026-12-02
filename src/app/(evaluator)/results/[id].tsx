// src/app/(evaluator)/results/[id].tsx
import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react-native";
import { Screen } from "../../../components/ui/Screen";
import { AppText } from "../../../components/ui/AppText";
import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { useTheme } from "../../../constants/theme";
import { evaluationsApi } from "../../../services/evaluationsApi";
import { EvaluationRequest, Gap } from "../../../types/evaluation";

const STEPS = [
  "Extraction du texte des PDF...",
  "Analyse sémantique des politiques...",
  "Comparaison avec le référentiel ISO 27001...",
  "Génération des recommandations...",
];

export default function ResultsScreen() {
  const { colors, spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [request, setRequest] = useState<EvaluationRequest | null>(null);
  const [step, setStep] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Polling toutes les 2 secondes tant que status === in_progress
  useEffect(() => {
    const poll = async () => {
      const data = await evaluationsApi.getById(id);
      setRequest(data);

      if (data?.status === "in_progress") {
        setStep((s) => Math.min(s + 1, STEPS.length - 1));
      }
    };

    poll();
    intervalRef.current = setInterval(poll, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [id]);

  // Si l'analyse est terminée, on arrête le polling
  useEffect(() => {
    if (request?.status === "validated" && intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, [request?.status]);

  if (!request) {
    return (
      <Screen>
        <AppText color="secondary">Chargement...</AppText>
      </Screen>
    );
  }

  // En cours d'analyse
  if (request.status === "in_progress") {
    return (
      <Screen>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText variant="subtitle" style={{ marginTop: spacing.lg }}>
            Analyse en cours...
          </AppText>
          <AppText variant="body" color="secondary" style={{ marginTop: spacing.sm, textAlign: "center" }}>
            {STEPS[step]}
          </AppText>
          <View style={{ width: "80%", height: 8, backgroundColor: colors.border, borderRadius: 4, marginTop: spacing.lg, overflow: "hidden" }}>
            <View style={{ width: `${((step + 1) / STEPS.length) * 100}%`, height: "100%", backgroundColor: colors.primary }} />
          </View>
          <AppText variant="caption" color="secondary" style={{ marginTop: spacing.sm }}>
            Étape {step + 1} / {STEPS.length}
          </AppText>
        </View>
      </Screen>
    );
  }

  // Résultats disponibles
  if (!request.report) {
    return (
      <Screen>
        <AppText color="secondary">Rapport indisponible.</AppText>
      </Screen>
    );
  }

  const report = request.report;

  const getGapStyle = (gap: Gap) => {
    switch (gap.status) {
      case "covered": return { icon: CheckCircle2, color: colors.success, label: "Couvert" };
      case "partial": return { icon: AlertCircle, color: colors.accent, label: "Partiel" };
      case "not_documented": return { icon: XCircle, color: colors.error, label: "Non documenté" };
    }
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card style={{ alignItems: "center" }}>
          <AppText variant="caption" color="secondary">Score de conformité</AppText>
          <AppText variant="title" style={{ fontSize: 48, color: colors.primary }}>
            {report.score}/100
          </AppText>
        </Card>

        <Card>
          <AppText variant="subtitle" style={{ marginBottom: spacing.sm }}>Synthèse IA</AppText>
          <AppText variant="body" color="secondary">{report.summary}</AppText>
        </Card>

        <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
          Exigences analysées ({report.gaps.length})
        </AppText>
        {report.gaps.map((gap) => {
          const s = getGapStyle(gap);
          const Icon = s.icon;
          return (
            <Card key={gap.id}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon size={20} color={s.color} />
                <AppText variant="body" style={{ flex: 1, marginLeft: spacing.sm, fontWeight: "600" }}>
                  {gap.requirement}
                </AppText>
              </View>
              <AppText variant="caption" style={{ color: s.color, marginTop: 4, fontWeight: "600" }}>
                {s.label}
              </AppText>
              {gap.evidence && (
                <AppText variant="caption" color="secondary" style={{ marginTop: 4 }}>
                  📄 {gap.evidence.documentName} (page {gap.evidence.page})
                </AppText>
              )}
            </Card>
          );
        })}

        <View style={{ marginTop: spacing.lg }}>
          <Button title="Retour au dossier" variant="secondary" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
});