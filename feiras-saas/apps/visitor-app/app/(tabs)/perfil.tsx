import { useEffect, useState } from "react";
import { Session } from "@supabase/supabase-js";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "@/lib/supabase";

export default function PerfilScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => subscription.subscription.unsubscribe();
  }, []);

  async function handleLogin() {
    setLoading(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) setError(signInError.message);
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Perfil</Text>

        {session ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{session.user.email}</Text>
            <Text style={styles.cardText}>Credencial digital e QR Code ficam disponíveis aqui após a compra do ingresso (Hi.Events).</Text>
            <Pressable style={styles.buttonSecondary} onPress={handleLogout}>
              <Text style={styles.buttonSecondaryText}>Sair</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.card}>
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="Senha"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            {error && <Text style={styles.error}>{error}</Text>}
            <Pressable style={styles.button} onPress={handleLogin} disabled={loading}>
              <Text style={styles.buttonText}>{loading ? "Entrando…" : "Entrar"}</Text>
            </Pressable>
          </View>
        )}
      </View>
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
    gap: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: "600", color: "#1e293b" },
  cardText: { fontSize: 13, color: "#64748b" },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  button: { backgroundColor: "#0f766e", borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  buttonText: { color: "#ffffff", fontWeight: "600", fontSize: 14 },
  buttonSecondary: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  buttonSecondaryText: { color: "#334155", fontWeight: "600", fontSize: 13 },
});
