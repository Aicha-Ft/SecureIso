// src/app/(admin)/(tabs)/index.tsx
import React, { useCallback, useState } from "react";
import { View, StyleSheet, ScrollView, RefreshControl } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Screen } from "../../../components/ui/Screen";
import { AppText } from "../../../components/ui/AppText";
import { Card } from "../../../components/ui/Card";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { useTheme } from "../../../constants/theme";
import { adminApi } from "../../../services/adminApi";
import { AdminStats } from "../../../types/admin";

export default function AdminDashboard() {
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const data = await adminApi.getStats();
    setStats(data);
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  if (!stats) {
    return (
      <Screen>
        <AppText color="secondary">Chargement des statistiques...</AppText>
      </Screen>
    );
  }

  const kpis = [
    { label: "Demandes", value: stats.totalRequests, color: colors.primary },
    { label: "Utilisateurs", value: stats.totalUsers, color: colors.secondary },
    { label: "Score moyen", value: `${stats.averageScore}/100`, color: colors.success },
    { label: "Taux validé", value: `${stats.validationRate}%`, color: colors.accent },
  ];

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending": return "En attente";
      case "in_progress": return "En cours";
      case "validated": return "Validé";
      case "rejected": return "Refusé";
      default: return status;
    }
  };

  const relativeTime = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return "à l'instant";
    if (hours < 24) return `il y a ${hours}h`;
    const days = Math.floor(hours / 24);
    return `il y a ${days}j`;
  };

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      >
        {/* KPI Grid */}
        <View style={styles.kpiGrid}>
          {kpis.map((kpi, i) => (
            <Card key={i} style={styles.kpiCard}>
              <AppText variant="caption" color="secondary">{kpi.label}</AppText>
              <AppText variant="title" style={{ color: kpi.color, marginTop: 4 }}>{kpi.value}</AppText>
            </Card>
          ))}
        </View>

        {/* Délai moyen */}
        <Card>
          <View style={styles.rowBetween}>
            <View>
              <AppText variant="caption" color="secondary">Délai moyen de traitement</AppText>
              <AppText variant="title" style={{ color: colors.primary, marginTop: 4 }}>
                {stats.averageProcessingDays} jour{stats.averageProcessingDays > 1 ? "s" : ""}
              </AppText>
            </View>
            <AppText style={{ fontSize: 40 }}>⏱️</AppText>
          </View>
        </Card>

        {/* Utilisateurs par rôle */}
        <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
          Utilisateurs par rôle
        </AppText>
        <Card>
          {[
            { label: "Entreprises", value: stats.usersByRole.company, color: colors.primary },
            { label: "Évaluateurs", value: stats.usersByRole.evaluator, color: colors.accent },
            { label: "Admins", value: stats.usersByRole.admin, color: colors.success },
          ].map((row, i) => {
            const max = Math.max(stats.usersByRole.company, stats.usersByRole.evaluator, stats.usersByRole.admin, 1);
            return (
              <View key={i} style={{ marginBottom: spacing.sm }}>
                <View style={styles.rowBetween}>
                  <AppText variant="body" color="secondary">{row.label}</AppText>
                  <AppText variant="body" style={{ fontWeight: "600", color: row.color }}>{row.value}</AppText>
                </View>
                <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3, marginTop: 4 }}>
                  <View
                    style={{
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: row.color,
                      width: `${(row.value / max) * 100}%`,
                    }}
                  />
                </View>
              </View>
            );
          })}
        </Card>

        {/* Répartition par statut */}
        <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
          Demandes par statut
        </AppText>
        <Card>
          {[
            { label: "En attente", value: stats.requestsByStatus.pending, color: colors.accent },
            { label: "En cours", value: stats.requestsByStatus.in_progress, color: colors.primary },
            { label: "Validées", value: stats.requestsByStatus.validated, color: colors.success },
            { label: "Refusées", value: stats.requestsByStatus.rejected, color: colors.error },
          ].map((row, i) => (
            <View key={i} style={{ marginBottom: spacing.sm }}>
              <View style={styles.rowBetween}>
                <AppText variant="body" color="secondary">{row.label}</AppText>
                <AppText variant="body" style={{ fontWeight: "600", color: row.color }}>{row.value}</AppText>
              </View>
              <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3, marginTop: 4 }}>
                <View
                  style={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: row.color,
                    width: `${stats.totalRequests > 0 ? (row.value / stats.totalRequests) * 100 : 0}%`,
                  }}
                />
              </View>
            </View>
          ))}
        </Card>

        {/* Activité récente */}
        <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
          Activité récente
        </AppText>
        <Card>
          {stats.recentActivity.length === 0 && (
            <AppText variant="caption" color="secondary">Aucune activité récente.</AppText>
          )}
          {stats.recentActivity.map((activity, i) => (
            <View
              key={activity.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: spacing.sm,
                borderBottomWidth: i < stats.recentActivity.length - 1 ? 1 : 0,
                borderBottomColor: colors.border,
              }}
            >
              <View style={{ flex: 1 }}>
                <AppText variant="body" numberOfLines={1}>{activity.companyName}</AppText>
                <AppText variant="caption" color="secondary">{relativeTime(activity.createdAt)}</AppText>
              </View>
              <StatusBadge status={activity.status} label={getStatusLabel(activity.status)} />
            </View>
          ))}
        </Card>

        {/* Top entreprises */}
        <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
          Top entreprises
        </AppText>
        <Card>
          {stats.topCompanies.map((company, i) => (
            <View
              key={company.companyName}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: spacing.sm,
                borderBottomWidth: i < stats.topCompanies.length - 1 ? 1 : 0,
                borderBottomColor: colors.border,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: i === 0 ? colors.accent : colors.secondaryButton,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: spacing.sm,
                  }}
                >
                  <AppText variant="caption" style={{ fontWeight: "700", color: i === 0 ? "#FFF" : colors.primary }}>
                    {i + 1}
                  </AppText>
                </View>
                <AppText variant="body" numberOfLines={1} style={{ flex: 1 }}>
                  {company.companyName}
                </AppText>
              </View>
              <AppText variant="caption" color="secondary">
                {company.requestCount} demande{company.requestCount > 1 ? "s" : ""}
              </AppText>
            </View>
          ))}
        </Card>

        <AppText variant="caption" color="secondary" style={{ textAlign: "center", marginTop: spacing.lg }}>
          📊 Données mockées — en attente du backend
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 12 },
  kpiCard: { width: "48%", marginBottom: 0 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});