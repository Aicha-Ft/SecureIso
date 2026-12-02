// src/components/ui/Card.tsx
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { useTheme } from "../../constants/theme";

type CardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
};

export const Card: React.FC<CardProps> = ({ children, style }) => {
  const { colors, radius, spacing, isDark } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderColor: colors.border,
          padding: spacing.md,
          // En mode clair on met une ombre douce, en sombre juste la bordure
          ...(isDark
            ? { borderWidth: 1 }
            : {
                borderWidth: 0,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 3,
              }),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: "100%",
    marginBottom: 12,
  },
});