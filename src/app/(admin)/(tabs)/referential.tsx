// src/app/(admin)/(tabs)/referential.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { ChevronDown, ChevronUp, Search } from "lucide-react-native";
import { Screen } from "../../../components/ui/Screen";
import { AppText } from "../../../components/ui/AppText";
import { Card } from "../../../components/ui/Card";
import { useTheme } from "../../../constants/theme";
import { adminApi } from "../../../services/adminApi";
import { ISORequirement } from "../../../types/admin";

export default function AdminReferential() {
  const { colors, spacing, radius } = useTheme();

  const [requirements, setRequirements] = useState<ISORequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  // Par défaut, toutes les catégories sont dépliées
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    adminApi.getISORequirements().then((data) => {
      setRequirements(data);
      // Initialiser toutes les catégories comme dépliées
      const initial: Record<string, boolean> = {};
      data.forEach((r) => {
        initial[r.category] = true;
      });
      setExpanded(initial);
      setLoading(false);
    });
  }, []);

  // Filtrage par recherche (code, titre, description)
  const filtered = useMemo(() => {
    if (!search.trim()) return requirements;
    const q = search.toLowerCase();
    return requirements.filter(
      (r) =>
        r.code.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }, [requirements, search]);

  // Regroupement par catégorie
  const categories = useMemo(() => {
    const map = new Map<string, ISORequirement[]>();
    filtered.forEach((r) => {
      if (!map.has(r.category)) map.set(r.category, []);
      map.get(r.category)!.push(r);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const toggleCategory = (cat: string) => {
    setExpanded((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  if (loading) {
    return (
      <Screen>
        <AppText color="secondary">Chargement du référentiel...</AppText>
      </Screen>
    );
  }

  return (
    <Screen>
      {/* Header */}
      <AppText variant="subtitle" style={{ marginBottom: 4 }}>
        Référentiel ISO/IEC 27001
      </AppText>
      <AppText variant="caption" color="secondary" style={{ marginBottom: spacing.md }}>
        {requirements.length} exigences • {new Set(requirements.map((r) => r.category)).size} catégories
        {search && ` • ${filtered.length} résultat(s)`}
      </AppText>

      {/* Barre de recherche */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radius.md,
          paddingHorizontal: spacing.sm,
          marginBottom: spacing.md,
        }}
      >
        <Search size={18} color={colors.textSecondary} />
        <TextInput
          placeholder="Rechercher (ex: A.8, cryptographie...)"
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
          style={{
            flex: 1,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.sm,
            color: colors.textPrimary,
            fontSize: 15,
          }}
        />
      </View>

      {/* Liste des catégories */}
      <FlatList
        data={categories}
        keyExtractor={([cat]) => cat}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Card>
            <AppText color="secondary" style={{ textAlign: "center" }}>
              Aucune exigence ne correspond à "{search}".
            </AppText>
          </Card>
        }
        renderItem={({ item: [category, items] }) => {
          const isOpen = expanded[category] ?? true;
          return (
            <View style={{ marginBottom: spacing.md }}>
              {/* En-tête de catégorie cliquable */}
              <TouchableOpacity
                onPress={() => toggleCategory(category)}
                activeOpacity={0.7}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: colors.secondaryButton,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.md,
                  marginBottom: isOpen ? spacing.sm : 0,
                }}
              >
                <View style={{ flex: 1 }}>
                  <AppText variant="body" style={{ fontWeight: "700", color: colors.primary }}>
                    {category}
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    {items.length} exigence{items.length > 1 ? "s" : ""}
                  </AppText>
                </View>
                {isOpen ? (
                  <ChevronUp size={20} color={colors.primary} />
                ) : (
                  <ChevronDown size={20} color={colors.primary} />
                )}
              </TouchableOpacity>

              {/* Contenu de la catégorie (si dépliée) */}
              {isOpen &&
                items.map((req) => (
                  <Card key={req.id}>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                      <View
                        style={{
                          backgroundColor: `${colors.primary}15`,
                          paddingHorizontal: 8,
                          paddingVertical: 2,
                          borderRadius: 4,
                        }}
                      >
                        <AppText variant="caption" style={{ fontWeight: "700", color: colors.primary }}>
                          {req.code}
                        </AppText>
                      </View>
                    </View>
                    <AppText variant="body" style={{ marginTop: spacing.xs, fontWeight: "600" }}>
                      {req.title}
                    </AppText>
                    <AppText variant="caption" color="secondary" style={{ marginTop: 4, lineHeight: 18 }}>
                      {req.description}
                    </AppText>
                  </Card>
                ))}
            </View>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({});