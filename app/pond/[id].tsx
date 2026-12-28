import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Card } from "../../src/components";
import { PhotoActionsSheet, PhotoFrame, usePhotoPicker } from "../../src/Photos";
import { SensorGauge } from "../../src/SensorGauge";
import type { SensorKey } from "../../src/SensorGauge";
import { Text } from "../../src/AppText";
import { useApp } from "../../src/AppContext";
import { useColors } from "../../src/theme";
import type { ColorPalette } from "../../src/theme";
import { KeyboardSafeScreen } from "../../src/KeyboardSafeScreen";
import { useSensorData } from "../../src/useSensorData";

export default function PondDetail() {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ponds, savePond } = useApp();
  const pond = ponds.find((item) => item.id === id);
  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const sensorData = useSensorData(id);
  const photoPicker = usePhotoPicker(async (photoUri) => {
    if (!pond) throw new Error("This pond is no longer available.");
    await savePond({ ...pond, photoUri });
    setPhotoSheetOpen(false);
  });

  if (!pond) {
    return (
      <View style={styles.missing}>
        <Text style={styles.title}>Pond not found</Text>
        <Button title="← Back to ponds" secondary onPress={() => router.back()} />
      </View>
    );
  }

  const toggleStatus = async () => {
    await savePond({ ...pond, status: pond.status === "Active" ? "Under review" : "Active" });
  };
  const removePondPhoto = async () => {
    try {
      await savePond({ ...pond, photoUri: undefined });
      setPhotoSheetOpen(false);
    } catch (error) {
      Alert.alert("Unable to remove photo", error instanceof Error ? error.message : "Please try again.");
    }
  };
  const sensorValues: Record<SensorKey, number> = {
    oxygen: sensorData.oxygen,
    ph: sensorData.ph,
    turbidity: sensorData.turbidity,
    temperature: sensorData.temperature,
    conductivity: sensorData.conductivity,
  };

  return (
    <View style={styles.page}>
      <KeyboardSafeScreen contentContainerStyle={styles.container}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.back}>← Back to ponds</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Edit pond photo" onPress={() => setPhotoSheetOpen(true)}>
          <PhotoFrame photoUri={pond.photoUri} placeholder="Add pond photo" style={styles.pondPhoto} />
          <View style={styles.photoEditBadge}><Text style={styles.photoEditText}>Edit photo</Text></View>
        </Pressable>
        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.title}>{pond.name}</Text>
            <Text style={styles.subtitle}>{pond.type} pond · {pond.species}</Text>
          </View>
        </View>

        <View style={styles.stats}>
          <Card style={styles.stat}><Text style={styles.statLabel}>Fish stocked</Text><Text style={styles.statNumber}>{pond.fishCount.toLocaleString()}</Text></Card>
          <Card style={styles.stat}>
            <Text style={styles.statLabel}>Pond status</Text>
            <View style={styles.statusValue}>
              <Text style={styles.statNumber}>{pond.status}</Text>
              <Text headingBackground="none" style={[styles.statusMark, pond.status === "Active" ? styles.activeStatus : styles.inactiveStatus]}>
                {pond.status === "Active" ? "✓✓" : "×"}
              </Text>
            </View>
          </Card>
        </View>

        <Text style={styles.sectionTitle}>Pond details</Text>
        <Card style={styles.detailsCard}>
          <Text style={styles.detail}>Species: {pond.species}</Text>
          <Text style={styles.detail}>Size: {pond.length || "—"} × {pond.width || "—"} × {pond.depth || "—"} m</Text>
          <Text style={styles.detail}>Date stocked: {pond.stockedAt || "Not set"}</Text>
          <View style={styles.statusAction}>
            <Button title={pond.status === "Active" ? "Mark under review" : "Set active"} secondary onPress={toggleStatus} />
          </View>
        </Card>

        <View style={styles.sensorHeading}>
          <Text style={styles.sectionTitle}>Water sensors</Text>
        </View>
        <Text style={styles.sectionHint}>Sensor hardware is not connected</Text>
        <View style={styles.sensorGrid}>
          {(Object.keys(sensorValues) as SensorKey[]).map((key) => (
            <SensorGauge key={key} sensor={key} value={sensorValues[key]} connected={sensorData.connected} />
          ))}
        </View>

      </KeyboardSafeScreen>
      <PhotoActionsSheet
        visible={photoSheetOpen}
        busy={photoPicker.busy}
        onClose={() => setPhotoSheetOpen(false)}
        onTakePhoto={() => { setPhotoSheetOpen(false); void photoPicker.takePhoto(); }}
        onChooseFromGallery={() => { setPhotoSheetOpen(false); void photoPicker.chooseFromGallery(); }}
        onRemove={pond.photoUri ? () => { void removePondPhoto(); } : undefined}
      />
    </View>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingTop: 46, paddingBottom: 44 },
  pondPhoto: { width: "100%", height: 210, borderRadius: 20 },
  photoEditBadge: { position: "absolute", right: 12, bottom: 12, borderRadius: 15, backgroundColor: colors.blue, paddingHorizontal: 11, paddingVertical: 6 },
  photoEditText: { color: colors.white, fontSize: 10, fontWeight: "700" },
  missing: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: colors.background },
  backButton: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", minHeight: 46, marginBottom: 8, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.forest },
  back: { color: colors.white, fontWeight: "900", fontSize: 16, marginLeft: 8, textAlign: "center" },
  hero: { flexDirection: "row", alignItems: "center", marginBottom: 17 },
  heroCopy: { flex: 1 },
  title: { color: colors.navy, fontSize: 27, fontWeight: "900" },
  subtitle: { color: colors.muted, marginLeft: 5 },
  stats: { flexDirection: "row", gap: 10 },
  stat: { flex: 1 },
  statLabel: { color: colors.muted, fontSize: 12, fontWeight: "700" },
  statusValue: { flexDirection: "row", alignItems: "center", gap: 6 },
  statusMark: { fontSize: 16, fontWeight: "900" },
  activeStatus: { color: colors.blue },
  inactiveStatus: { color: colors.red },
  statNumber: { color: colors.navy, fontSize: 18, fontWeight: "900", marginTop: 9 },
  detail: { color: colors.muted, lineHeight: 20, marginTop: 4 },
  sectionTitle: { color: colors.navy, fontSize: 19, fontWeight: "900", marginTop: 22, marginBottom: 5 },
  sensorHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionHint: { color: colors.muted, fontSize: 12, marginBottom: 10, lineHeight: 18 },
  sensorGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 9 },
  detailsCard: { padding: 15 },
  statusAction: { marginTop: 13 },
});
