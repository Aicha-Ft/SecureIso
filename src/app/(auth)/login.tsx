
import { View, Text, StyleSheet } from "react-native";

export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenue sur SecureISO AI</Text>
      <Text style={styles.description}>
        Votre espace de connexion sera disponible ici.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F2",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#4056A1",
    textAlign: "center",
  },
  description: {
    marginTop: 15,
    fontSize: 15,
    color: "#777C8C",
    textAlign: "center",
  },
});
