// src/app/(company)/index.tsx
import React, { useEffect, useState, useCallback } from "react";
import { View, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Plus } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { AppText } from "../../components/ui/AppText";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useTheme } from "../../constants/theme";
import { evaluationsApi } from "../../services/evaluationsApi";
import { EvaluationRequest } from "../../types/evaluation";

export default function CompanyDashboard() {
  const { colors, spacing } = useTheme();
  const router = useRouter();

  const [evaluations, setEvaluations] = useState<EvaluationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEvaluations = async () => {
    try {
      setError(null);
      const data = await evaluationsApi.list();
      setEvaluations(data);
    } catch (e: any) {
      setError(e.message || "Impossible de charger les demandes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Recharge à chaque fois qu'on revient sur l'écran (utile après création)
  useFocusEffect(
    useCallback(() => {
      loadEvaluations();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadEvaluations();
  };

  const getStatusLabel = (status: EvaluationRequest["status"]) => {
    switch (status) {
      case "pending": return "En attente";
      case "in_progress": return "En cours";
      case "validated": return "Validé";
      case "rejected": return "Refusé";
    }
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <Screen>
        <View style={styles.center}>
          <AppText variant="body" color="secondary">Chargement des demandes...</AppText>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      {/* Header avec bouton nouvelle demande */}
      <View style={[styles.header, { marginBottom: spacing.md }]}>
        <View style={{ flex: 1 }}>
          <AppText variant="subtitle">Mes demandes</AppText>
          <AppText variant="caption" color="secondary">
            {evaluations.length} demande{evaluations.length > 1 ? "s" : ""}
          </AppText>
        </View>
        <TouchableOpacity
          onPress={() => router.push("/(company)/new-request")}
          style={{
            backgroundColor: colors.primary,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderRadius: 999,
          }}
        >
          <Plus size={16} color="#FFF" />
          <AppText variant="body" style={{ color: "#FFF", marginLeft: 4, fontWeight: "600" }}>
            Nouvelle
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Erreur */}
      {error && (
        <Card style={{ borderColor: colors.error }}>
          <AppText variant="body" style={{ color: colors.error }}>{error}</AppText>
          <Button title="Réessayer" variant="secondary" onPress={loadEvaluations} />
        </Card>
      )}

      {/* Liste vide */}
      {!error && evaluations.length === 0 && (
        <Card>
          <AppText variant="body" color="secondary" style={{ textAlign: "center" }}>
            Aucune demande pour le moment.
          </AppText>
          <View style={{ height: spacing.md }} />
          <Button title="Créer ma première demande" onPress={() => router.push("/(company)/new-request")} />
        </Card>
      )}

      {/* Liste des demandes */}
      <FlatList
        data={evaluations}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => router.push(`/(company)/request/${item.id}`)}>
            <Card>
              <View style={styles.rowBetween}>
                <AppText variant="subtitle" style={{ flex: 1 }} numberOfLines={1}>
                  {item.companyName}
                </AppText>
                <StatusBadge status={item.status} label={getStatusLabel(item.status)} />
              </View>
              <AppText variant="body" color="secondary" numberOfLines={2} style={{ marginTop: 4 }}>
                {item.description || "Pas de description"}
              </AppText>
              <View style={[styles.rowBetween, { marginTop: spacing.sm }]}>
                <AppText variant="caption" color="secondary">{formatDate(item.createdAt)}</AppText>
                <AppText variant="caption" color="secondary">
                  📎 {item.files.length} fichier{item.files.length > 1 ? "s" : ""}
                </AppText>
              </View>
            </Card>
          </TouchableOpacity>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { flexDirection: "row", alignItems: "center" },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});