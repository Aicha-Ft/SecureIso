// src/app/(company)/new-request.tsx
import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from "react-native";
import { useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import { FileText, X } from "lucide-react-native";
import { Screen } from "../../components/ui/Screen";
import { AppText } from "../../components/ui/AppText";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useTheme } from "../../constants/theme";
import { evaluationsApi } from "../../services/evaluationsApi";
import { EvidenceFile } from "../../types/evaluation";

export default function NewRequestScreen() {
  const { colors, spacing } = useTheme();
  const router = useRouter();

  const [companyName, setCompanyName] = useState("");
  const [sector, setSector] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<EvidenceFile[]>([]);
  const [loading, setLoading] = useState(false);

  const pickFiles = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const newFiles: EvidenceFile[] = result.assets.map((asset, index) => ({
        id: `${Date.now()}-${index}`,
        name: asset.name,
        uri: asset.uri,
        size: asset.size ?? 0,
        mimeType: asset.mimeType ?? "application/pdf",
        uploadedAt: new Date().toISOString(),
      }));

      setFiles((prev) => [...prev, ...newFiles]);
    } catch (e) {
      Alert.alert("Erreur", "Impossible de sélectionner les fichiers.");
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = async () => {
    if (!companyName || !sector || !contactEmail) {
      Alert.alert("Champs manquants", "Veuillez remplir au minimum le nom, le secteur et l'email.");
      return;
    }
    setLoading(true);
    try {
      await evaluationsApi.create({ companyName, sector, contactEmail, description, files });
      Alert.alert("Succès", "Votre demande a été soumise.");
      router.back();
    } catch (e: any) {
      Alert.alert("Erreur", e.message || "Impossible de soumettre la demande.");
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "—";
    const kb = bytes / 1024;
    return kb > 1024 ? `${(kb / 1024).toFixed(1)} Mo` : `${kb.toFixed(0)} Ko`;
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <AppText variant="body" color="secondary" style={{ marginBottom: spacing.md }}>
          Remplissez les informations et ajoutez vos preuves documentaires (PDF).
        </AppText>

        <Card>
          <Input label="Nom de l'entreprise *" value={companyName} onChangeText={setCompanyName} placeholder="Acme Corp" />
          <Input label="Secteur d'activité *" value={sector} onChangeText={setSector} placeholder="Technologie, Santé..." />
          <Input
            label="Email de contact *"
            value={contactEmail}
            onChangeText={setContactEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="contact@acme.com"
          />
          <Input
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Décrivez brièvement votre besoin..."
            multiline
          />

          {/* Section fichiers */}
          <AppText variant="body" style={{ marginTop: spacing.sm, marginBottom: spacing.sm, fontWeight: "600" }}>
            Preuves documentaires (PDF)
          </AppText>

          {files.map((file) => (
            <View
              key={file.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                padding: spacing.sm,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                marginBottom: spacing.sm,
              }}
            >
              <FileText size={18} color={colors.primary} />
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <AppText variant="caption" numberOfLines={1}>{file.name}</AppText>
                <AppText variant="caption" color="secondary">{formatSize(file.size)}</AppText>
              </View>
              <TouchableOpacity onPress={() => removeFile(file.id)} style={{ padding: 4 }}>
                <X size={18} color={colors.error} />
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity
            onPress={pickFiles}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderStyle: "dashed",
              borderRadius: 8,
              padding: spacing.md,
              alignItems: "center",
              marginBottom: spacing.md,
            }}
          >
            <AppText variant="body" style={{ color: colors.primary, fontWeight: "600" }}>
              + Ajouter des PDF
            </AppText>
            <AppText variant="caption" color="secondary">
              Sélection multiple autorisée
            </AppText>
          </TouchableOpacity>

          <Button title="Soumettre la demande" onPress={handleSubmit} loading={loading} />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({});