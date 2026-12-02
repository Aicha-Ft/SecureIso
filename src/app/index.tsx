import { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";

const ONBOARDING_KEY = "secureiso_onboarding_completed_v1";

export default function IndexScreen() {
  useEffect(() => {
    const verifierIntroduction = async () => {
      try {
        const completed =
          await SecureStore.getItemAsync(ONBOARDING_KEY);

        if (completed === "true") {
          router.replace("/(auth)/login");
        } else {
          router.replace("/onboarding");
        }
      } catch (error) {
        console.error("Erreur de vérification :", error);
        router.replace("/onboarding");
      }
    };

    verifierIntroduction();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#4056A1" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F2",
    alignItems: "center",
    justifyContent: "center",
  },
});
