// src/app/(company)/request/[id].tsx
import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { FileText } from "lucide-react-native";
import { Screen } from "../../../components/ui/Screen";
import { AppText } from "../../../components/ui/AppText";
import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { useTheme } from "../../../constants/theme";
import { evaluationsApi } from "../../../services/evaluationsApi";
import { EvaluationRequest } from "../../../types/evaluation";

export default function RequestDetailScreen() {
  const { colors, spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [request, setRequest] = useState<EvaluationRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const data = await evaluationsApi.getById(id);
      setRequest(data);
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <Screen>
        <View style={styles.center}>
          <AppText color="secondary">Chargement...</AppText>
        </View>
      </Screen>
    );
  }

  if (!request) {
    return (
      <Screen>
        <AppText>Demande introuvable.</AppText>
      </Screen>
    );
  }

  const getStatusLabel = () => {
    switch (request.status) {
      case "pending": return "En attente";
      case "in_progress": return "En cours d'analyse";
      case "validated": return "Validé";
      case "rejected": return "Refusé";
    }
  };

  return (
    <Screen>
      <ScrollView>
        <Card>
          <View style={styles.rowBetween}>
            <AppText variant="subtitle" style={{ flex: 1 }}>{request.companyName}</AppText>
            <StatusBadge status={request.status} label={getStatusLabel()} />
          </View>
          <AppText variant="caption" color="secondary" style={{ marginTop: 4 }}>
            {request.sector} • {new Date(request.createdAt).toLocaleDateString("fr-FR")}
          </AppText>
          <AppText variant="body" style={{ marginTop: spacing.md }}>{request.description || "Pas de description."}</AppText>
        </Card>

        <AppText variant="body" style={{ fontWeight: "700", marginTop: spacing.md, marginBottom: spacing.sm }}>
          Preuves documentaires ({request.files.length})
        </AppText>

        {request.files.length === 0 && (
          <Card>
            <AppText variant="caption" color="secondary">Aucun fichier joint.</AppText>
          </Card>
        )}

        {request.files.map((f) => (
          <Card key={f.id}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <FileText size={18} color={colors.primary} />
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <AppText variant="body" numberOfLines={1}>{f.name}</AppText>
                <AppText variant="caption" color="secondary">
                  {(f.size / 1024).toFixed(0)} Ko
                </AppText>
              </View>
            </View>
          </Card>
        ))}

        {request.status === "validated" && request.report && (
          <View style={{ marginTop: spacing.md }}>
            <Button
              title="Voir le rapport de pré-évaluation"
              onPress={() => router.push(`/(company)/report/${request.id}`)}
            />
          </View>
        )}

        {request.status === "in_progress" && (
          <Card style={{ marginTop: spacing.md, borderColor: colors.accent }}>
            <AppText variant="body" style={{ color: colors.accent, fontWeight: "600" }}>
              ⏳ Analyse en cours
            </AppText>
            <AppText variant="caption" color="secondary" style={{ marginTop: 4 }}>
              L'évaluateur analyse vos documents. Vous recevrez une notification dès que le rapport sera prêt.
            </AppText>
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});