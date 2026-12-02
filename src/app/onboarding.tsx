
import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import {
  ShieldCheck,
  FileUp,
  Sparkles,
  ArrowRight,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

const ONBOARDING_KEY = "secureiso_onboarding_completed_v1";

const pages = [
  {
    title: "Préparez votre entreprise",
    description:
      "Découvrez une solution intelligente pour préparer votre entreprise à la pré-évaluation ISO/IEC 27001:2022.",
    detail: "La sécurité de l'information commence ici.",
    Icon: ShieldCheck,
    color: "#4056A1",
  },
  {
    title: "Centralisez vos documents",
    description:
      "Rassemblez les informations de votre entreprise et déposez tous vos documents PDF disponibles en une seule étape.",
    detail: "Même les documents manquants peuvent être signalés.",
    Icon: FileUp,
    color: "#D79922",
  },
  {
    title: "Analysez et progressez",
    description:
      "Notre intelligence artificielle analyse vos documents, identifie les écarts et propose des recommandations.",
    detail:
      "Les résultats sont vérifiés et validés par un évaluateur humain.",
    Icon: Sparkles,
    color: "#F13C20",
  },
];

export default function OnboardingScreen() {
  const [currentPage, setCurrentPage] = useState(0);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const translateAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const current = pages[currentPage];
  const Icon = current.Icon;
  const isLastPage = currentPage === pages.length - 1;

  useEffect(() => {
    fadeAnim.setValue(0);
    translateAnim.setValue(25);
    scaleAnim.setValue(0.9);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.spring(translateAnim, {
        toValue: 0,
        tension: 45,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 45,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentPage]);

  const terminerIntroduction = async () => {
    try {
      await SecureStore.setItemAsync(ONBOARDING_KEY, "true");
      router.replace("/(auth)/login");
    } catch (error) {
      console.error("Erreur de sauvegarde :", error);
    }
  };

  const passerPageSuivante = () => {
    if (isLastPage) {
      terminerIntroduction();
    } else {
      setCurrentPage((previous) => previous + 1);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.brandContainer}>
          <View style={styles.brandIcon}>
            <Text style={styles.brandLetter}>S</Text>
          </View>

          <Text style={styles.brandName}>SecureISO AI</Text>
        </View>

        {!isLastPage && (
          <TouchableOpacity
            onPress={terminerIntroduction}
            style={styles.skipButton}
          >
            <Text style={styles.skipText}>Passer</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <Animated.View
          style={[
            styles.illustration,
            {
              opacity: fadeAnim,
              transform: [
                { translateY: translateAnim },
                { scale: scaleAnim },
              ],
            },
          ]}
        >
          <View
            style={[
              styles.iconBackground,
              { backgroundColor: `${current.color}15` },
            ]}
          >
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: current.color },
              ]}
            >
              <Icon size={65} color="#FFFFFF" strokeWidth={1.7} />
            </View>

            <View style={styles.smallDecoration}>
              <Sparkles size={24} color="#D79922" />
            </View>
          </View>

          <View style={styles.decorativeCircle} />
        </Animated.View>

        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: translateAnim }],
            },
          ]}
        >
          <Text style={styles.pageNumber}>
            ÉTAPE {currentPage + 1} / {pages.length}
          </Text>

          <Text style={styles.title}>{current.title}</Text>

          <Text style={styles.description}>
            {current.description}
          </Text>

          <View style={styles.detailContainer}>
            <View
              style={[
                styles.detailDot,
                { backgroundColor: current.color },
              ]}
            />
            <Text style={styles.detailText}>{current.detail}</Text>
          </View>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {pages.map((page, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentPage === index && styles.activeDot,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.nextButton}
          onPress={passerPageSuivante}
          activeOpacity={0.85}
        >
          <Text style={styles.nextButtonText}>
            {isLastPage ? "Commencer" : "Suivant"}
          </Text>

          <ArrowRight size={21} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.footerNote}>
          From compliance to confidence.
        </Text>

        <Text style={styles.disclaimer}>
          SecureISO AI fournit une pré-évaluation documentaire,
          et non une certification ISO officielle.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F2",
    paddingHorizontal: 25,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#4056A1",
    justifyContent: "center",
    alignItems: "center",
  },
  brandLetter: {
    fontSize: 23,
    fontWeight: "800",
    color: "#EEF2BA",
  },
  brandName: {
    fontSize: 19,
    fontWeight: "800",
    color: "#4056A1",
  },
  skipButton: {
    padding: 10,
  },
  skipText: {
    color: "#777C8C",
    fontSize: 14,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  illustration: {
    width: width * 0.72,
    height: width * 0.72,
    maxWidth: 290,
    maxHeight: 290,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 38,
  },
  iconBackground: {
    width: "85%",
    height: "85%",
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  iconCircle: {
    width: 145,
    height: 145,
    borderRadius: 42,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
  },
  smallDecoration: {
    position: "absolute",
    right: 5,
    top: 18,
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },
  decorativeCircle: {
    position: "absolute",
    bottom: 0,
    left: 15,
    width: 18,
    height: 18,
    borderRadius: 20,
    backgroundColor: "#D79922",
  },
  textContainer: {
    alignItems: "center",
    paddingHorizontal: 8,
  },
  pageNumber: {
    color: "#D79922",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#273452",
    textAlign: "center",
    marginBottom: 18,
  },
  description: {
    fontSize: 15,
    color: "#6C7180",
    textAlign: "center",
    lineHeight: 25,
  },
  detailContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
    gap: 9,
  },
  detailDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
  },
  detailText: {
    color: "#4056A1",
    fontSize: 12,
    fontWeight: "600",
    flexShrink: 1,
  },
  footer: {
    paddingBottom: 15,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    marginBottom: 25,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: "#D5D7DF",
  },
  activeDot: {
    width: 27,
    backgroundColor: "#4056A1",
  },
  nextButton: {
    height: 57,
    borderRadius: 17,
    backgroundColor: "#4056A1",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  nextButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  footerNote: {
    textAlign: "center",
    color: "#D79922",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 18,
  },
  disclaimer: {
    textAlign: "center",
    color: "#9295A0",
    fontSize: 10,
    marginTop: 7,
    lineHeight: 15,
  },
});
