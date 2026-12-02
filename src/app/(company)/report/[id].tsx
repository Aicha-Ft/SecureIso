// src/app/(company)/report/[id].tsx
import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react-native";
import { Screen } from "../../../components/ui/Screen";
import { AppText } from "../../../components/ui/AppText";
import { Card } from "../../../components/ui/Card";
import { useTheme } from "../../../constants/theme";
import { evaluationsApi } from "../../../services/evaluationsApi";
import { EvaluationRequest, Gap } from "../../../types/evaluation";

export default function ReportScreen() {
  const { colors, spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [request, setRequest] = useState<EvaluationRequest | null>(null);

  useEffect(() => {
    evaluationsApi.getById(id).then(setRequest);
  }, [id]);

  if (!request || !request.report) {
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
      <ScrollView>
        {/* Score */}
        <Card style={{ alignItems: "center" }}>
          <AppText variant="caption" color="secondary">Score de conformité</AppText>
          <AppText variant="title" style={{ fontSize: 48, color: colors.primary }}>{report.score}/100</AppText>
        </Card>

        {/* Résumé */}
        <Card>
          <AppText variant="subtitle" style={{ marginBottom: spacing.sm }}>Synthèse</AppText>
          <AppText variant="body" color="secondary">{report.summary}</AppText>
        </Card>

        {/* Écarts */}
        <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
          Écarts identifiés ({report.gaps.length})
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
                  📄 Preuve : {gap.evidence.documentName} (page {gap.evidence.page})
                </AppText>
              )}
            </Card>
          );
        })}

        {/* Recommandations */}
        <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
          Recommandations
        </AppText>
        <Card>
          {report.recommendations.map((rec, i) => (
            <View key={i} style={{ flexDirection: "row", marginBottom: spacing.sm }}>
              <AppText variant="body" style={{ color: colors.primary, fontWeight: "700" }}>• </AppText>
              <AppText variant="body" color="secondary" style={{ flex: 1 }}>{rec}</AppText>
            </View>
          ))}
        </Card>

        <AppText variant="caption" color="secondary" style={{ textAlign: "center", marginTop: spacing.lg }}>
          ⚠️ Ce rapport est une pré-évaluation. Il ne constitue pas une certification officielle ISO/IEC 27001.
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({});