import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Card } from "../src/components";
import { Text } from "../src/AppText";
import { SensorGauge } from "../src/SensorGauge";
import type { SensorKey } from "../src/SensorGauge";
import { useColors } from "../src/theme";
import type { ColorPalette } from "../src/theme";

const sensors: { key: SensorKey; point: string }[] = [
  { key: "temperature", point: "Ponds and source intake" },
  { key: "ph", point: "Ponds and source intake" },
  { key: "oxygen", point: "Pond water" },
  { key: "turbidity", point: "Intake, settling and filtration" },
  { key: "conductivity", point: "Filtration" },
];

const treatmentSensors: { key: SensorKey; point: string }[] = [
  { key: "temperature", point: "Source intake" },
  { key: "ph", point: "Source intake" },
  { key: "turbidity", point: "Intake, settling and filtration" },
  { key: "conductivity", point: "Filtration" },
];

export default function Sensors() {
  const colors = useColors();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { station, stage } = useLocalSearchParams<{ station?: string; stage?: string }>();
  const isTreatment = station === "treatment";
  const treatmentStageLabels: Record<string, string> = {
    intake: "Source intake",
    settling: "Screening & settling",
    filtration: "Filtration",
  };
  const treatmentStage = stage ? treatmentStageLabels[stage] : undefined;
  const treatmentStagePoint: Record<string, string> = {
    intake: "intake",
    settling: "settling",
    filtration: "filtration",
  };
  const treatmentStageFilter = stage ? treatmentStagePoint[stage] : undefined;
  const visibleSensors = isTreatment
    ? treatmentSensors.filter((sensor) =>
        !treatmentStageFilter || sensor.point.toLowerCase().includes(treatmentStageFilter),
      )
    : sensors;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.container}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>
      <Text style={styles.eyebrow}>SENSOR MONITORING</Text>
      <Text style={styles.title}>{isTreatment ? (treatmentStage || "Treatment plant") : "Farm sensors"}</Text>
      <Text style={styles.subtitle}>Live sensor readings are not available until devices are connected.</Text>
      <Card style={styles.statusCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.statusTitle}>No sensors connected</Text>
          <Text style={styles.detail}>No demonstration values are shown as live measurements.</Text>
        </View>
      </Card>
      <Text style={styles.sectionTitle}>Monitoring points</Text>
      <View style={styles.measurements}>
        {visibleSensors.map((sensor) => (
          <SensorGauge
            key={sensor.key}
            sensor={sensor.key}
            value={0}
            connected={false}
            detail={`Station: ${sensor.point}`}
          />
        ))}
      </View>
      {!isTreatment ? (
        <View style={styles.register}>
          <Button
            title="Sensor registration (coming soon)"
            secondary
            onPress={() => Alert.alert("Sensor registration", "Device registration and live data require the future ESP32/API integration. No sensor is registered from this preview.")}
          />
        </View>
      ) : null}
    </ScrollView>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingTop: 46, paddingBottom: 36 },
  backButton: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", minHeight: 46, marginBottom: 12, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.forest },
  back: { color: colors.white, fontWeight: "900", fontSize: 16, marginLeft: 8, textAlign: "center" },
  eyebrow: { color: colors.orange, fontSize: 11, letterSpacing: 1.4, fontWeight: "900" },
  title: { color: colors.navy, fontSize: 28, fontWeight: "900", marginTop: 4 },
  subtitle: { color: colors.muted, marginTop: 5, marginBottom: 18, lineHeight: 20 },
  statusCard: { flexDirection: "row", alignItems: "center" },
  statusTitle: { color: colors.text, fontWeight: "900" },
  detail: { color: colors.muted, marginTop: 5, lineHeight: 19, fontSize: 13 },
  sectionTitle: { color: colors.navy, fontWeight: "900", fontSize: 18, marginTop: 22, marginBottom: 10 },
  measurements: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 9 },
  register: { marginTop: 12 },
});
