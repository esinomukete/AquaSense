import React, { useMemo, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Field } from "../src/components";
import { Text } from "../src/AppText";
import { useApp } from "../src/AppContext";
import { useColors } from "../src/theme";
import type { ColorPalette } from "../src/theme";
import { KeyboardSafeScreen } from "../src/KeyboardSafeScreen";

export default function Auth() {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { signIn, onboarded } = useApp();
  const [mode, setMode] = useState<"signin" | "create">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    if (!email.includes("@") || password.length < 6) return setError("Enter a valid email and a password of at least 6 characters.");
    if (mode === "create" && (!fullName.trim() || !phone.trim() || !country.trim())) return setError("Complete all account details.");
    await signIn({ fullName: fullName.trim() || "Aqua Farmer", email: email.trim(), phone: phone.trim(), country: country.trim() || "Not set", units: "Metric" });
    router.replace(onboarded ? "/(tabs)" : "/farm");
  };

  return (
    <KeyboardSafeScreen contentContainerStyle={styles.container}>
      <Text style={styles.brand}>AquaSense</Text>
      <Text style={styles.title}>{mode === "signin" ? "Welcome back" : "Create your account"}</Text>
      <Text style={styles.subtitle}>Local demo account — data stays on this device.</Text>
      <View style={styles.tabs}>
        <Text onPress={() => setMode("signin")} style={[styles.tab, mode === "signin" && styles.tabActive]}>Sign in</Text>
        <Text onPress={() => setMode("create")} style={[styles.tab, mode === "create" && styles.tabActive]}>Create account</Text>
      </View>
      {mode === "create" && <><Field label="Full name" value={fullName} onChangeText={setFullName} placeholder="e.g. Ada Okafor" /><Field label="Phone number" value={phone} onChangeText={setPhone} placeholder="+234..." keyboardType="phone-pad" /><Field label="Country" value={country} onChangeText={setCountry} placeholder="Country" /></>}
      <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
      <Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title={mode === "signin" ? "Sign in locally" : "Create local account"} onPress={submit} />
      {mode === "signin" ? <Text style={styles.link} onPress={() => Alert.alert("Demo recovery", "No remote email or SMS is sent in this version. The account remains stored locally on this device.")}>Forgot password?</Text> : null}
    </KeyboardSafeScreen>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: colors.background, padding: 24, paddingTop: 8, justifyContent: "center" },
  brand: { color: colors.blue, fontSize: 20, fontWeight: "900", marginBottom: 18 },
  title: { color: colors.navy, fontSize: 30, fontWeight: "900" },
  subtitle: { color: colors.muted, marginTop: 8, marginBottom: 20 },
  tabs: { flexDirection: "row", backgroundColor: colors.blueLight, borderWidth: 1, borderColor: colors.forest, borderRadius: 14, marginBottom: 18, padding: 4 },
  tab: { flex: 1, textAlign: "center", paddingVertical: 10, color: colors.muted, fontWeight: "700" },
  tabActive: { backgroundColor: colors.white, color: colors.orange, borderRadius: 8, overflow: "hidden" },
  error: { color: colors.red, marginBottom: 12, lineHeight: 20 },
  link: { color: colors.forest, textAlign: "center", marginTop: 18, fontWeight: "700" },
});
