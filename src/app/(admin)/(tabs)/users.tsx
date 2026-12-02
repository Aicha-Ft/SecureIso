// src/app/(admin)/(tabs)/users.tsx
import React, { useEffect, useState } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import { Screen } from "../../../components/ui/Screen";
import { AppText } from "../../../components/ui/AppText";
import { Card } from "../../../components/ui/Card";
import { useTheme } from "../../../constants/theme";
import { adminApi } from "../../../services/adminApi";
import { AdminUser } from "../../../types/admin";

const ROLE_LABEL: Record<string, string> = {
  company: "Entreprise",
  evaluator: "Évaluateur",
  admin: "Admin",
};

const ROLE_COLOR = (role: string, colors: any) => {
  if (role === "company") return colors.primary;
  if (role === "evaluator") return colors.accent;
  return colors.success;
};

export default function AdminUsers() {
  const { colors, spacing } = useTheme();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getUsers().then((data) => {
      setUsers(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <Screen>
        <AppText color="secondary">Chargement...</AppText>
      </Screen>
    );
  }

  return (
    <Screen>
      <AppText variant="subtitle" style={{ marginBottom: spacing.sm }}>
        Tous les utilisateurs ({users.length})
      </AppText>
      <FlatList
        data={users}
        keyExtractor={(u) => u.id}
        renderItem={({ item }) => (
          <Card>
            <View style={styles.rowBetween}>
              <AppText variant="subtitle" style={{ flex: 1 }} numberOfLines={1}>{item.name}</AppText>
              <View style={{ backgroundColor: `${ROLE_COLOR(item.role, colors)}20`, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 }}>
                <AppText variant="caption" style={{ color: ROLE_COLOR(item.role, colors), fontWeight: "700" }}>
                  {ROLE_LABEL[item.role]}
                </AppText>
              </View>
            </View>
            <AppText variant="caption" color="secondary" style={{ marginTop: 4 }}>{item.email}</AppText>
            {item.companyName && (
              <AppText variant="caption" color="secondary">🏢 {item.companyName}</AppText>
            )}
            <AppText variant="caption" color="secondary" style={{ marginTop: spacing.sm }}>
              Inscrit le {new Date(item.createdAt).toLocaleDateString("fr-FR")}
            </AppText>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});