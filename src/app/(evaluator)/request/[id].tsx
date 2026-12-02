// src/app/(evaluator)/request/[id].tsx
import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { FileText, Sparkles } from "lucide-react-native";
import { Screen } from "../../../components/ui/Screen";
import { AppText } from "../../../components/ui/AppText";
import { Card } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { useTheme } from "../../../constants/theme";
import { evaluationsApi } from "../../../services/evaluationsApi";
import { EvaluationRequest } from "../../../types/evaluation";

export default function EvaluatorRequestScreen() {
  const { colors, spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [request, setRequest] = useState<EvaluationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    evaluationsApi.getById(id).then((data) => {
      setRequest(data);
      setLoading(false);
    });
  }, [id]);

  const handleStartAnalysis = async () => {
    setActionLoading(true);
    try {
      await evaluationsApi.startAnalysis(id);
      // Redirection immédiate vers l'écran de résultats qui fera le polling
      router.push(`/(evaluator)/results/${id}`);
    } catch (e: any) {
      Alert.alert("Erreur", e.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleValidate = async () => {
    setActionLoading(true);
    try {
      await evaluationsApi.validate(id);
      Alert.alert("Succès", "Dossier validé.");
      loadRequest();
    } catch (e: any) {
      Alert.alert("Erreur", e.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestMore = () => {
    Alert.prompt?.(
      "Demander des compléments",
      "Expliquez ce qui manque :",
      async (message) => {
        if (!message) return;
        setActionLoading(true);
        try {
          await evaluationsApi.requestMore(id, message);
          Alert.alert("Envoyé", "L'entreprise a été notifiée.");
          loadRequest();
        } catch (e: any) {
          Alert.alert("Erreur", e.message);
        } finally {
          setActionLoading(false);
        }
      }
    ) ?? Alert.alert("Non supporté", "Cette action nécessite un appareil iOS.");
  };

  const loadRequest = async () => {
    const data = await evaluationsApi.getById(id);
    setRequest(data);
  };

  if (loading) {
    return (
      <Screen>
        <AppText color="secondary">Chargement...</AppText>
      </Screen>
    );
  }

  if (!request) {
    return (
      <Screen>
        <AppText>Dossier introuvable.</AppText>
      </Screen>
    );
  }

  const getStatusLabel = () => {
    switch (request.status) {
      case "pending": return "En attente";
      case "in_progress": return "En cours";
      case "validated": return "Validé";
      case "rejected": return "Refusé";
    }
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* En-tête */}
        <Card>
          <View style={styles.rowBetween}>
            <AppText variant="subtitle" style={{ flex: 1 }}>{request.companyName}</AppText>
            <StatusBadge status={request.status} label={getStatusLabel()} />
          </View>
          <AppText variant="caption" color="secondary" style={{ marginTop: 4 }}>
            {request.sector} • {request.contactEmail}
          </AppText>
          <AppText variant="body" style={{ marginTop: spacing.md }}>{request.description}</AppText>
        </Card>

        {/* Fichiers */}
        <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
          Preuves documentaires ({request.files.length})
        </AppText>
        {request.files.length === 0 && (
          <Card>
            <AppText variant="caption" color="secondary">Aucun fichier joint.</AppText>
          </Card>
        )}
        {request.files.map((f) => (
          <Card key={f.id}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <FileText size={18} color={colors.primary} />
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <AppText variant="body" numberOfLines={1}>{f.name}</AppText>
                <AppText variant="caption" color="secondary">
                  {(f.size / 1024).toFixed(0)} Ko
                </AppText>
              </View>
            </View>
          </Card>
        ))}

        {/* Actions selon statut */}
        <View style={{ marginTop: spacing.lg }}>
          {request.status === "pending" && (
            <>
              <Button
                title="🚀 Lancer l'analyse IA"
                onPress={handleStartAnalysis}
                loading={actionLoading}
              />
              <AppText variant="caption" color="secondary" style={{ textAlign: "center", marginTop: spacing.sm }}>
                Durée estimée : ~5 secondes (simulation)
              </AppText>
            </>
          )}

          {request.status === "in_progress" && (
            <Button
              title="Voir la progression"
              onPress={() => router.push(`/(evaluator)/results/${id}`)}
            />
          )}

          {request.status === "validated" && (
            <>
              <Button
                title="Voir les résultats"
                onPress={() => router.push(`/(evaluator)/results/${id}`)}
              />
              <View style={{ height: spacing.sm }} />
              <Button title="Demander des compléments" variant="secondary" onPress={handleRequestMore} />
            </>
          )}

          {request.status === "rejected" && (
            <Card style={{ borderColor: colors.error }}>
              <AppText variant="body" style={{ color: colors.error, fontWeight: "600" }}>
                Des compléments ont été demandés.
              </AppText>
            </Card>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});