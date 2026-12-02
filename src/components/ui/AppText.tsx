// src/components/ui/AppText.tsx
import React from "react";
import { Text, TextProps, TextStyle } from "react-native";
import { useTheme } from "../../constants/theme";

type AppTextProps = TextProps & {
  variant?: "body" | "title" | "subtitle" | "caption";
  color?: "primary" | "secondary";
  style?: TextStyle | TextStyle[];
};

export const AppText: React.FC<AppTextProps> = ({
  variant = "body",
  color = "primary",
  style,
  children,
  ...rest
}) => {
  const { colors } = useTheme();

  const variantStyle = {
    title: { fontSize: 28, fontWeight: "800" as const },
    subtitle: { fontSize: 20, fontWeight: "700" as const },
    body: { fontSize: 16, fontWeight: "400" as const },
    caption: { fontSize: 12, fontWeight: "400" as const },
  }[variant];

  const colorStyle = {
    primary: colors.textPrimary,
    secondary: colors.textSecondary,
  }[color];

  return (
    <Text style={[variantStyle, { color: colorStyle }, style]} {...rest}>
      {children}
    </Text>
  );
};