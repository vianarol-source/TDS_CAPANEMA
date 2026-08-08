import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiFetch } from "@/lib/api";
import { useDemoEvent } from "@/lib/use-demo-event";

interface Stand {
  id: string;
  code: string;
}

interface Pavilion {
  id: string;
  name: string;
  stands: Stand[];
}

export default function MapaScreen() {
  const { event, error: eventError } = useDemoEvent();
  const [pavilions, setPavilions] = useState<Pavilion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!event) return;
    apiFetch<Pavilion[]>(`/pavilions?eventId=${event.id}`)
      .then(setPavilions)
      .catch((err: Error) => setError(err.message));
  }, [event]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Mapa da feira</Text>
        <Text style={styles.note}>
          Renderização visual com Mapbox (pins georreferenciados) é o próximo
          passo — ver docs/02-modulos.md §2 e docs/09-roadmap.md. Esta lista já
          usa a estrutura real de pavilhões/estandes da API.
        </Text>

        {(eventError || error) && <Text style={styles.error}>{eventError ?? error}</Text>}
        {!eventError && !error && !pavilions && <ActivityIndicator color="#0f766e" />}

        {pavilions?.map((pavilion) => (
          <View key={pavilion.id} style={styles.card}>
            <Text style={styles.cardTitle}>{pavilion.name}</Text>
            <View style={styles.chipRow}>
              {pavilion.stands.map((stand) => (
                <View key={stand.id} style={styles.chip}>
                  <Text style={styles.chipText}>{stand.code}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  content: { padding: 24, gap: 16 },
  title: { fontSize: 22, fontWeight: "700", color: "#0f766e" },
  note: { fontSize: 12, color: "#94a3b8" },
  error: { color: "#b91c1c", fontSize: 13 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: "600", color: "#1e293b" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { backgroundColor: "#f1f5f9", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  chipText: { fontSize: 12, color: "#475569" },
});
