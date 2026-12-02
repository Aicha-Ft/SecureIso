// src/app/explore.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import { Screen } from "../components/ui/Screen";
import { Card } from "../components/ui/Card";
import { AppText } from "../components/ui/AppText";
import { Button } from "../components/ui/Button";
import { useTheme } from "../constants/theme";

export default function ExploreScreen() {
  const { colors, spacing } = useTheme();

  return (
    <Screen>
      <AppText variant="title">Explorer</AppText>
      <AppText variant="body" color="secondary" style={{ marginBottom: spacing.lg }}>
        Cet écran est un exemple. Vous pouvez le remplacer par votre propre contenu.
      </AppText>

      <Card>
        <AppText variant="subtitle" style={{ marginBottom: spacing.sm }}>
          SecureISO AI
        </AppText>
        <AppText variant="body" color="secondary">
          Plateforme de pré-évaluation ISO/IEC 27001 assistée par IA.
        </AppText>
      </Card>

      <View style={{ height: spacing.md }} />
      <Button title="Retour" variant="secondary" onPress={() => {}} />
    </Screen>
  );
}

const styles = StyleSheet.create({});