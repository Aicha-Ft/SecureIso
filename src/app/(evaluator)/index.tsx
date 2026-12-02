// src/app/(evaluator)/index.tsx
import React, { useCallback, useState } from "react";
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Screen } from "../../components/ui/Screen";
import { AppText } from "../../components/ui/AppText";
import { Card } from "../../components/ui/Card";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useTheme } from "../../constants/theme";
import { evaluationsApi } from "../../services/evaluationsApi";
import { EvaluationRequest, EvaluationStatus } from "../../types/evaluation";

type Filter = "all" | EvaluationStatus;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Tous" },
  { key: "pending", label: "En attente" },
  { key: "in_progress", label: "En cours" },
  { key: "validated", label: "Validé" },
  { key: "rejected", label: "Refusé" },
];

export default function EvaluatorDashboard() {
  const { colors, spacing } = useTheme();
  const router = useRouter();

  const [evaluations, setEvaluations] = useState<EvaluationRequest[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadEvaluations = async () => {
    try {
      const data = await evaluationsApi.listAll();
      setEvaluations(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadEvaluations();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadEvaluations();
  };

  const filtered = filter === "all" ? evaluations : evaluations.filter((e) => e.status === filter);

  const getStatusLabel = (status: EvaluationStatus) => {
    switch (status) {
      case "pending": return "En attente";
      case "in_progress": return "En cours";
      case "validated": return "Validé";
      case "rejected": return "Refusé";
    }
  };

  return (
    <Screen>
      <AppText variant="subtitle" style={{ marginBottom: spacing.sm }}>
        Dossiers à traiter
      </AppText>

      {/* Filtres */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: spacing.md, gap: 6 }}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={{
                paddingHorizontal: spacing.sm,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: active ? colors.primary : colors.secondaryButton,
              }}
            >
              <AppText
                variant="caption"
                style={{ color: active ? "#FFF" : colors.primary, fontWeight: "600" }}
              >
                {f.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <AppText color="secondary">Chargement...</AppText>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <Card>
              <AppText color="secondary" style={{ textAlign: "center" }}>
                Aucun dossier dans cette catégorie.
              </AppText>
            </Card>
          }
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => router.push(`/(evaluator)/request/${item.id}`)}>
              <Card>
                <View style={styles.rowBetween}>
                  <AppText variant="subtitle" style={{ flex: 1 }} numberOfLines={1}>
                    {item.companyName}
                  </AppText>
                  <StatusBadge status={item.status} label={getStatusLabel(item.status)} />
                </View>
                <AppText variant="caption" color="secondary" style={{ marginTop: 4 }}>
                  {item.sector} • {item.contactEmail}
                </AppText>
                <AppText variant="body" color="secondary" numberOfLines={1} style={{ marginTop: 4 }}>
                  {item.description}
                </AppText>
                <AppText variant="caption" color="secondary" style={{ marginTop: spacing.sm }}>
                  📎 {item.files.length} fichier{item.files.length > 1 ? "s" : ""}
                </AppText>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});