import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Field } from "../src/components";
import { PhotoFrame, usePhotoPicker } from "../src/Photos";
import { Text } from "../src/AppText";
import { useApp } from "../src/AppContext";
import { useColors } from "../src/theme";
import type { ColorPalette } from "../src/theme";
import { KeyboardSafeScreen } from "../src/KeyboardSafeScreen";

export default function FarmSetup() {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { saveFarm, savePond } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [operation, setOperation] = useState("Catfish");
  const [size, setSize] = useState("");
  const [pondName, setPondName] = useState("");
  const [pondType, setPondType] = useState("Earthen");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [depth, setDepth] = useState("");
  const [fishCount, setFishCount] = useState("");
  const [stockedAt, setStockedAt] = useState(new Date().toISOString().slice(0, 10));
  const [sources, setSources] = useState<string[]>([]);
  const [photoUri, setPhotoUri] = useState<string>();
  const [error, setError] = useState("");
  const photoPicker = usePhotoPicker(setPhotoUri);

  const toggleSource = (source: string) => setSources((current) => current.includes(source) ? current.filter((item) => item !== source) : [...current, source]);
  const complete = async () => {
    if (!name.trim() || !location.trim()) return setError("Enter the farm name and location.");
    await saveFarm({ name: name.trim(), location: location.trim(), operation, size: size.trim(), waterSources: sources, treatmentFacility: false, photoUri });
    if (pondName.trim()) await savePond({ id: Date.now().toString(), name: pondName.trim(), type: pondType, species: operation, fishCount: Number(fishCount) || 0, length, width, depth, status: "Active", stockedAt });
    router.replace("/(tabs)");
  };
  return (
    <KeyboardSafeScreen contentContainerStyle={styles.container}>
      <Text style={styles.eyebrow}>Farm setup</Text>
      <Text style={styles.title}>Step {step + 1} of 4</Text>
      <View style={styles.progress}><View style={[styles.progressFill, { width: `${((step + 1) / 4) * 100}%` }]} /></View>
      {step === 0 && <View style={styles.form}><Field label="Farm name" value={name} onChangeText={setName} placeholder="AquaSense Farm" /><Field label="Farm location" value={location} onChangeText={setLocation} placeholder="Town, state or area" /><Field label="Aquaculture operation" value={operation} onChangeText={setOperation} placeholder="Species or operation type" /><Field label="Approximate farm size" value={size} onChangeText={setSize} placeholder="e.g. 2 hectares" /></View>}
      {step === 1 && <View style={styles.form}><Field label="Pond name / ID" value={pondName} onChangeText={setPondName} placeholder="Pond 1" /><Field label="Pond type" value={pondType} onChangeText={setPondType} placeholder="Earthen, Concrete..." /><View style={styles.row}><View style={{ flex: 1 }}><Field label="Length (m)" value={length} onChangeText={setLength} keyboardType="numeric" /></View><View style={{ width: 10 }} /><View style={{ flex: 1 }}><Field label="Width (m)" value={width} onChangeText={setWidth} keyboardType="numeric" /></View></View><Field label="Depth (m)" value={depth} onChangeText={setDepth} keyboardType="numeric" /><Field label="Number of fish" value={fishCount} onChangeText={setFishCount} keyboardType="numeric" /><Field label="Date stocked" value={stockedAt} onChangeText={setStockedAt} placeholder="YYYY-MM-DD" /></View>}
      {step === 2 && <View style={styles.form}><Text style={styles.sectionLabel}>Water sources</Text><View style={styles.chips}>{["Borehole", "Well", "River", "Stream", "Rainwater", "Municipal supply"].map((item) => <Text key={item} onPress={() => toggleSource(item)} style={[styles.chip, sources.includes(item) && styles.chipActive]}>{item}</Text>)}</View><Text style={styles.optional}>Optional — more farm details can be added later in settings.</Text></View>}
      {step === 3 ? (
        <View style={styles.photoStep}>
          <Text style={styles.sectionLabel}>Add a photo of your farm</Text>
          <PhotoFrame photoUri={photoUri} placeholder="Farm photo" style={styles.farmPhotoPreview} />
          <Button title={photoPicker.busy ? "Preparing photo..." : "Take photo"} onPress={() => { void photoPicker.takePhoto(); }} disabled={photoPicker.busy} />
          <View style={{ height: 10 }} />
          <Button title="Choose from gallery" secondary onPress={() => { void photoPicker.chooseFromGallery(); }} disabled={photoPicker.busy} />
          <Text accessibilityRole="button" onPress={() => { void complete(); }} style={styles.skipPhoto}>Skip for now</Text>
        </View>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.actions}><View style={{ flex: 1 }}><Button title="← Back" secondary onPress={() => step === 0 ? router.back() : setStep(step - 1)} /></View><View style={{ width: 12 }} /><View style={{ flex: 1 }}><Button title={step === 3 ? "Complete setup" : "Continue"} onPress={() => step === 3 ? complete() : setStep(step + 1)} disabled={photoPicker.busy} /></View></View>
    </KeyboardSafeScreen>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: colors.background, padding: 24, paddingTop: 46 },
  eyebrow: { color: colors.orange, fontWeight: "800", marginBottom: 6 },
  title: { color: colors.navy, fontSize: 28, fontWeight: "900", marginBottom: 14 },
  progress: { height: 8, backgroundColor: colors.blueLight, borderRadius: 4, marginBottom: 24, overflow: "hidden", borderWidth: 1, borderColor: colors.forest },
  progressFill: { height: "100%", backgroundColor: colors.green, borderRadius: 4 },
  form: { flex: 1 },
  photoStep: { flex: 1, gap: 12 },
  farmPhotoPreview: { height: 250, borderRadius: 20, marginBottom: 8 },
  skipPhoto: { alignSelf: "center", color: colors.forest, fontWeight: "700", padding: 10, marginTop: 4 },
  row: { flexDirection: "row" },
  sectionLabel: { color: colors.text, fontWeight: "800", marginBottom: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.forest, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, color: colors.text, overflow: "hidden" },
  chipActive: { backgroundColor: colors.greenLight, borderColor: colors.forest, color: colors.forest, fontWeight: "800" },
  optional: { color: colors.muted, marginTop: 22, lineHeight: 20 },
  error: { color: colors.orange, marginBottom: 12 },
  actions: { flexDirection: "row", marginTop: 12 },
});
