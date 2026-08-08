import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiFetch } from "@/lib/api";
import { useDemoEvent } from "@/lib/use-demo-event";

interface Session {
  id: string;
  title: string;
  type: "talk" | "workshop";
  startsAt: string;
  endsAt: string;
  venue: { name: string } | null;
}

export default function AgendaScreen() {
  const { event, error: eventError } = useDemoEvent();
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!event) return;
    apiFetch<Session[]>(`/events/${event.id}/sessions`)
      .then(setSessions)
      .catch((err: Error) => setError(err.message));
  }, [event]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Agenda</Text>

        {(eventError || error) && <Text style={styles.error}>{eventError ?? error}</Text>}
        {!eventError && !error && !sessions && <ActivityIndicator color="#0f766e" />}

        {sessions?.map((session) => (
          <View key={session.id} style={styles.card}>
            <Text style={styles.badge}>{session.type === "talk" ? "Palestra" : "Workshop"}</Text>
            <Text style={styles.cardTitle}>{session.title}</Text>
            <Text style={styles.cardText}>
              {new Date(session.startsAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} ·{" "}
              {session.venue?.name ?? "Local a definir"}
            </Text>
          </View>
        ))}

        {sessions && sessions.length === 0 && <Text style={styles.cardText}>Nenhuma sessão cadastrada ainda.</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  content: { padding: 24, gap: 16 },
  title: { fontSize: 22, fontWeight: "700", color: "#0f766e" },
  error: { color: "#b91c1c", fontSize: 13 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 4,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#ecfdf5",
    color: "#0f766e",
    fontSize: 11,
    fontWeight: "600",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  cardTitle: { fontSize: 16, fontWeight: "600", color: "#1e293b" },
  cardText: { fontSize: 13, color: "#64748b" },
});
