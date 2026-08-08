import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDemoEvent } from "@/lib/use-demo-event";

export default function HomeScreen() {
  const { event, error } = useDemoEvent();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Feiras SaaS</Text>
        <Text style={styles.subtitle}>App do Visitante</Text>

        {error && <Text style={styles.error}>{error}</Text>}
        {!error && !event && <ActivityIndicator color="#0f766e" />}
        {event && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{event.name}</Text>
            <Text style={styles.cardText}>
              {new Date(event.startsAt).toLocaleDateString("pt-BR")} — {new Date(event.endsAt).toLocaleDateString("pt-BR")}
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Assistente de IA</Text>
          <Text style={styles.cardText}>
            "Onde fica o banheiro mais próximo?", "quais empresas trabalham com energia?" — o
            assistente conversacional é o próximo módulo do roadmap (Fase 3, ver docs/02-modulos.md §5).
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  content: { padding: 24, gap: 16 },
  title: { fontSize: 24, fontWeight: "700", color: "#0f766e" },
  subtitle: { fontSize: 14, color: "#64748b", marginBottom: 8 },
  error: { color: "#b91c1c", fontSize: 13 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 4,
  },
  cardTitle: { fontSize: 16, fontWeight: "600", color: "#1e293b" },
  cardText: { fontSize: 13, color: "#64748b" },
});
