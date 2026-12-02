// src/components/ui/Button.tsx
import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { useTheme } from "../../constants/theme";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
};

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
}) => {
  const { colors, radius, spacing } = useTheme();

  const getBackground = () => {
    if (variant === "primary") return colors.primary;
    if (variant === "secondary") return colors.secondaryButton;
    if (variant === "danger") return colors.error;
    return "transparent";
  };

  const getTextColor = () => {
    if (variant === "primary" || variant === "danger") return "#FFFFFF";
    if (variant === "secondary") return colors.primary;
    return colors.primary; // ghost
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.button,
        {
          backgroundColor: getBackground(),
          borderRadius: radius.md,
          paddingVertical: spacing.md,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text style={[styles.text, { color: getTextColor() }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    width: "100%",
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
  },
});