import React, { useMemo, useState } from "react";
import { Alert, Modal, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Card, Field } from "../../src/components";
import { Text } from "../../src/AppText";
import { useApp } from "../../src/AppContext";
import { useTabBarScrollHandler } from "../../src/TabBarScrollContext";
import { useColors } from "../../src/theme";
import type { ColorPalette } from "../../src/theme";
import { KeyboardSafeScreen } from "../../src/KeyboardSafeScreen";

const sourceOptions = ["Borehole", "Well", "River", "Stream", "Rainwater", "Municipal supply"];
const plantStages = [
  { key: "intake", title: "Source intake", sensors: "pH · Temperature · Turbidity", description: "Track incoming water before treatment." },
  { key: "settling", title: "Screening & settling", sensors: "Turbidity · Flow", description: "Monitor solids removal and flow through settling." },
  { key: "filtration", title: "Filtration", sensors: "Turbidity · Conductivity", description: "Observe water after the filtration stage." },
];

export default function Treatment() {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { farm, saveFarm } = useApp();
  const onTabBarScroll = useTabBarScrollHandler();
  const [sourceEditor, setSourceEditor] = useState(false);
  const [selectedSources, setSelectedSources] = useState<string[]>(farm?.waterSources || []);
  const [customSource, setCustomSource] = useState("");

  const openSourceEditor = () => {
    setSelectedSources(farm?.waterSources || []);
    setCustomSource("");
    setSourceEditor(true);
  };

  const toggleSource = (source: string) => {
    setSelectedSources((current) =>
      current.includes(source)
        ? current.filter((item) => item !== source)
        : [...current, source],
    );
  };

  const addCustomSource = () => {
    const source = customSource.trim();
    if (!source) return;
    if (!selectedSources.some((item) => item.toLowerCase() === source.toLowerCase())) {
      setSelectedSources((current) => [...current, source]);
    }
    setCustomSource("");
  };

  const saveSources = async () => {
    if (!farm) {
      Alert.alert("Farm unavailable", "Complete farm setup before editing water sources.");
      return;
    }
    await saveFarm({ ...farm, waterSources: selectedSources });
    setSourceEditor(false);
  };

  return (
    <View style={styles.page}>
      <KeyboardSafeScreen contentContainerStyle={styles.container} onScroll={onTabBarScroll}>
        <Text style={styles.eyebrow}>INCOMING WATER</Text>
        <Text style={styles.title}>Treatment plant</Text>
        <Text style={styles.subtitle}>Monitor water from its source through each treatment stage.</Text>

        <Card style={styles.sourceCard}>
          <View style={styles.sourceCopy}>
            <Text style={styles.cardTitle}>Water sources</Text>
            <Text style={styles.detail}>
              {farm?.waterSources?.length ? farm.waterSources.join(" · ") : "No sources recorded"}
            </Text>
          </View>
          <Pressable accessibilityRole="button" onPress={openSourceEditor} style={styles.editButton}>
            <Text style={styles.editText}>Edit</Text>
          </Pressable>
        </Card>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Treatment stages</Text>
            <Text style={styles.sectionSubtitle}>Plant sensor monitoring</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push("/sensors?station=treatment")}>
            <Text style={styles.link}>All sensors</Text>
          </Pressable>
        </View>

        {plantStages.map((stage) => (
          <Pressable
            key={stage.title}
            accessibilityRole="button"
            accessibilityLabel={`View ${stage.title} sensor readings`}
            onPress={() => router.push(`/sensors?station=treatment&stage=${stage.key}`)}
          >
            <Card style={styles.stageCard}>
              <View style={styles.stageHeading}>
                <View style={styles.stageCopy}>
                  <Text style={styles.cardTitle}>{stage.title}</Text>
                  <Text style={styles.detail}>{stage.description}</Text>
                </View>
              </View>
              <View style={styles.sensorReading}>
                <Text style={styles.sensorStatus}>View sensor readings</Text>
              </View>
              <Text style={styles.sensorTypes}>{stage.sensors}</Text>
              <Text style={styles.noReading}>Latest readings: — · Offline when no cache</Text>
            </Card>
          </Pressable>
        ))}

      </KeyboardSafeScreen>

      <Modal visible={sourceEditor} transparent animationType="slide" onRequestClose={() => setSourceEditor(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <KeyboardSafeScreen contentContainerStyle={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit water sources</Text>
              <Text style={styles.modalDetail}>Select all sources used by this farm.</Text>
              <View style={styles.chips}>
                {sourceOptions.map((source) => {
                  const selected = selectedSources.includes(source);
                  return (
                    <Pressable key={source} onPress={() => toggleSource(source)} style={[styles.chip, selected && styles.chipSelected]}>
                      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{source}</Text>
                    </Pressable>
                  );
                })}
                {selectedSources.filter((source) => !sourceOptions.includes(source)).map((source) => (
                  <Pressable key={source} onPress={() => toggleSource(source)} style={[styles.chip, styles.chipSelected]}>
                    <Text style={[styles.chipText, styles.chipTextSelected]}>{source}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.customSourceRow}>
                <View style={styles.customField}><Field label="Add another source" value={customSource} onChangeText={setCustomSource} placeholder="e.g. Spring" /></View>
                <Pressable accessibilityRole="button" onPress={addCustomSource} style={styles.addButton}><Text style={styles.addButtonText}>Add</Text></Pressable>
              </View>
              <Button title="Save water sources" onPress={saveSources} />
              <View style={{ height: 10 }} />
              <Button title="Cancel" secondary onPress={() => setSourceEditor(false)} />
            </KeyboardSafeScreen>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingTop: 46, paddingBottom: 132 },
  eyebrow: { color: colors.orange, fontSize: 11, letterSpacing: 1.4, fontWeight: "900" },
  title: { color: colors.navy, fontSize: 29, fontWeight: "900", marginTop: 4 },
  subtitle: { color: colors.muted, marginTop: 5, marginBottom: 19, lineHeight: 20 },
  sourceCard: { flexDirection: "row", alignItems: "center" },
  sourceCopy: { flex: 1, marginRight: 8 },
  cardTitle: { color: colors.orange, fontWeight: "800", fontSize: 16 },
  detail: { color: colors.muted, marginTop: 5, lineHeight: 20 },
  editButton: { minHeight: 44, alignItems: "center", justifyContent: "center", backgroundColor: colors.forest, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9 },
  editText: { color: colors.white, fontWeight: "800" },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 22, marginBottom: 10 },
  link: { color: colors.blue, fontWeight: "800" },
  sectionTitle: { color: colors.navy, fontSize: 19, fontWeight: "900", marginTop: 22, marginBottom: 6 },
  sectionSubtitle: { color: colors.muted, fontSize: 13, marginBottom: 10 },
  stageCard: { marginBottom: 10 },
  stageHeading: { flexDirection: "row", alignItems: "center" },
  stageCopy: { flex: 1 },
  sensorReading: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  sensorStatus: { color: colors.muted, fontSize: 12, fontWeight: "700" },
  sensorTypes: { color: colors.text, fontSize: 12, fontWeight: "700", marginTop: 7 },
  noReading: { color: colors.muted, fontSize: 12, marginTop: 4 },
  noteCard: { marginTop: 4 },
  noteTitle: { color: colors.navy, fontWeight: "900", fontSize: 15 },
  noteAction: { marginTop: 12 },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: colors.backdrop },
  modal: { height: "88%", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, paddingTop: 24, backgroundColor: colors.white, borderTopWidth: 3, borderTopColor: colors.forest },
  modalContent: { flexGrow: 1, paddingBottom: 24 },
  modalTitle: { color: colors.navy, fontSize: 23, fontWeight: "900" },
  modalDetail: { color: colors.muted, marginTop: 5, marginBottom: 16 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  chip: { minHeight: 44, justifyContent: "center", paddingVertical: 10, paddingHorizontal: 13, borderRadius: 12, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.forest },
  chipSelected: { backgroundColor: colors.forest, borderColor: colors.forest },
  chipText: { color: colors.text, fontWeight: "700" },
  chipTextSelected: { color: colors.white },
  customSourceRow: { flexDirection: "row", alignItems: "flex-end", marginBottom: 12 },
  customField: { flex: 1 },
  addButton: { minHeight: 48, marginBottom: 14, marginLeft: 9, backgroundColor: colors.blue, borderRadius: 12, borderWidth: 1, borderColor: colors.forest, paddingVertical: 15, paddingHorizontal: 16, justifyContent: "center" },
  addButtonText: { color: colors.white, fontWeight: "800" },
});
