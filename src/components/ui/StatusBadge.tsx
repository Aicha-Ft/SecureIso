// src/components/ui/StatusBadge.tsx
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../constants/theme";

type StatusType =
  | "pending"
  | "in_progress"
  | "validated"
  | "rejected"
  | "info";

type StatusBadgeProps = {
  status: StatusType;
  label: string;
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  const { colors, radius, spacing } = useTheme();

  // Mapping des couleurs selon le statut
  const getColor = () => {
    switch (status) {
      case "pending":
        return colors.accent; // Orange
      case "in_progress":
        return colors.primary; // Violet
      case "validated":
        return colors.success; // Vert
      case "rejected":
        return colors.error; // Rouge
      default:
        return colors.textSecondary;
    }
  };

  const color = getColor();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: `${color}15`, // 15 = ~8% d'opacité en hexa
          borderRadius: radius.full,
          paddingHorizontal: spacing.sm,
          paddingVertical: 4,
          borderColor: color,
          borderWidth: 1,
        },
      ]}
    >
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});