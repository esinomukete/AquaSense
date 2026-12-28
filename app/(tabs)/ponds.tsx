import React, { useMemo, useState } from "react";
import { Alert, Modal, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button, Card, Empty, Field } from "../../src/components";
import { PhotoActionsSheet, PhotoFrame, usePhotoPicker } from "../../src/Photos";
import { Text } from "../../src/AppText";
import { useApp } from "../../src/AppContext";
import { useTabBarScrollHandler } from "../../src/TabBarScrollContext";
import { useColors } from "../../src/theme";
import type { ColorPalette } from "../../src/theme";
import { KeyboardSafeScreen } from "../../src/KeyboardSafeScreen";
import type { Pond } from "../../src/types";

export default function Ponds() {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { ponds, savePond, deletePond } = useApp();
  const onTabBarScroll = useTabBarScrollHandler();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("Earthen");
  const [species, setSpecies] = useState("Catfish");
  const [fishCount, setFishCount] = useState("");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [depth, setDepth] = useState("");
  const [stockedAt, setStockedAt] = useState(new Date().toISOString().slice(0, 10));
  const [photoUri, setPhotoUri] = useState<string>();
  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const photoPicker = usePhotoPicker(async (uri) => {
    setPhotoUri(uri);
    setPhotoSheetOpen(false);
  });

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setType("Earthen");
    setSpecies("Catfish");
    setFishCount("");
    setLength("");
    setWidth("");
    setDepth("");
    setStockedAt(new Date().toISOString().slice(0, 10));
    setPhotoUri(undefined);
  };
  const openAddForm = () => {
    resetForm();
    setOpen(true);
  };
  const openEditForm = (pond: Pond) => {
    setEditingId(pond.id);
    setName(pond.name);
    setType(pond.type);
    setSpecies(pond.species);
    setFishCount(String(pond.fishCount));
    setLength(pond.length);
    setWidth(pond.width);
    setDepth(pond.depth);
    setStockedAt(pond.stockedAt || "");
    setPhotoUri(pond.photoUri);
    setOpen(true);
  };
  const save = async () => {
    if (!name.trim()) return Alert.alert("Pond name required", "Enter a name or identification number.");
    const existing = ponds.find((pond) => pond.id === editingId);
    await savePond({
      id: existing?.id ?? Date.now().toString(),
      name: name.trim(),
      type: type.trim(),
      species: species.trim(),
      fishCount: Number(fishCount) || 0,
      length,
      width,
      depth,
      status: existing?.status ?? "Active",
      photoUri,
      stockedAt,
    });
    setOpen(false);
    resetForm();
  };
  const confirmDelete = (id: string, pondName: string) => Alert.alert("Delete pond?", `${pondName} and its saved local link will be removed.`, [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => deletePond(id) }]);
  const openDetails = (id: string) => router.push(`/pond/${id}`);

  return (
    <View style={styles.page}>
      <View style={styles.header}><View><Text style={styles.title}>Ponds</Text><Text style={styles.subtitle}>{ponds.length} pond{ponds.length === 1 ? "" : "s"} managed</Text></View><Pressable accessibilityRole="button" onPress={openAddForm} style={styles.add}><Text style={styles.addText}>+ Add pond</Text></Pressable></View>
      <KeyboardSafeScreen contentContainerStyle={styles.container} onScroll={onTabBarScroll}>
        {ponds.length === 0 ? <Empty title="No ponds yet" detail="Add your first pond to begin stocking and activity records." /> : ponds.map((pond) => (
          <Card key={pond.id} style={styles.pondCard}>
            <Pressable accessibilityRole="button" accessibilityLabel={`View ${pond.name} photo and details`} onPress={() => openDetails(pond.id)}>
              <PhotoFrame photoUri={pond.photoUri} placeholder="Add pond photo" style={styles.pondPhoto} />
            </Pressable>
            <View style={styles.pondTop}>
              <Pressable accessibilityRole="button" onPress={() => openDetails(pond.id)} style={styles.pondSummary}>
                <Text style={styles.pondName}>{pond.name}</Text>
                <View style={styles.statusLine}>
                  <Text style={styles.detail}>{pond.type} · {pond.status}</Text>
                  <Text headingBackground="none" style={[styles.statusMark, pond.status === "Active" ? styles.activeStatus : styles.inactiveStatus]}>
                    {pond.status === "Active" ? "✓✓" : "×"}
                  </Text>
                </View>
              </Pressable>
              <View style={styles.pondActions}>
                <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${pond.name}`} onPress={() => openEditForm(pond)} style={styles.editButton}>
                  <Text style={styles.editText}>Edit</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${pond.name}`} onPress={() => confirmDelete(pond.id, pond.name)} style={styles.deleteButton}>
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={`View ${pond.name} details`} onPress={() => openDetails(pond.id)} style={styles.pondStats}>
              <View style={styles.pondStat}><Text style={styles.statNumber}>{pond.fishCount.toLocaleString()}</Text><Text style={styles.detail}>Fish stocked</Text></View>
              <View style={styles.pondStat}><Text style={styles.statNumber}>{pond.species}</Text><Text style={styles.detail}>Species</Text></View>
            </Pressable>
            <Text style={styles.detail}>Size: {pond.length || "—"} × {pond.width || "—"} × {pond.depth || "—"} m</Text>
            <Text style={styles.detail}>Date stocked: {pond.stockedAt || "Not set"}</Text>
          </Card>
        ))}
      </KeyboardSafeScreen>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => { setOpen(false); resetForm(); }}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <KeyboardSafeScreen contentContainerStyle={styles.modalContent}>
              <Text style={styles.modalTitle}>{editingId ? "Edit pond" : "Add pond"}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Choose pond photo" onPress={() => setPhotoSheetOpen(true)}>
                <PhotoFrame photoUri={photoUri} placeholder="Take a picture of the pond" style={styles.formPhoto} />
              </Pressable>
              <Field label="Pond name / ID" value={name} onChangeText={setName} />
              <Field label="Pond type" value={type} onChangeText={setType} />
              <Field label="Fish species" value={species} onChangeText={setSpecies} />
              <Field label="Number of fish" value={fishCount} onChangeText={setFishCount} keyboardType="numeric" />
              <View style={styles.row}>
                <View style={{ flex: 1 }}><Field label="Length (m)" value={length} onChangeText={setLength} keyboardType="numeric" /></View>
                <View style={{ width: 8 }} />
                <View style={{ flex: 1 }}><Field label="Width (m)" value={width} onChangeText={setWidth} keyboardType="numeric" /></View>
                <View style={{ width: 8 }} />
                <View style={{ flex: 1 }}><Field label="Depth (m)" value={depth} onChangeText={setDepth} keyboardType="numeric" /></View>
              </View>
              <Field label="Date stocked" value={stockedAt} onChangeText={setStockedAt} placeholder="YYYY-MM-DD" />
              <Button title={editingId ? "Save changes" : "Add pond"} onPress={save} />
              <View style={{ height: 10 }} />
              <Button title="Cancel" secondary onPress={() => { setOpen(false); resetForm(); }} />
            </KeyboardSafeScreen>
          </View>
        </View>
      </Modal>
      <PhotoActionsSheet
        visible={photoSheetOpen}
        busy={photoPicker.busy}
        onClose={() => setPhotoSheetOpen(false)}
        onTakePhoto={() => { setPhotoSheetOpen(false); void photoPicker.takePhoto(); }}
        onChooseFromGallery={() => { setPhotoSheetOpen(false); void photoPicker.chooseFromGallery(); }}
        onRemove={photoUri ? () => { setPhotoUri(undefined); setPhotoSheetOpen(false); } : undefined}
      />
    </View>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 46, paddingBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { color: colors.navy, fontSize: 28, fontWeight: "900" },
  subtitle: { color: colors.muted, marginTop: 4 },
  add: { minHeight: 48, borderRadius: 14, backgroundColor: colors.blue, borderWidth: 1, borderColor: colors.forest, alignItems: "center", justifyContent: "center", paddingHorizontal: 15 },
  addText: { color: colors.white, fontWeight: "800", fontSize: 13 },
  container: { paddingHorizontal: 20, paddingBottom: 132 },
  pondCard: { marginBottom: 12, gap: 8 },
  pondPhoto: { height: 110, borderRadius: 16 },
  formPhoto: { height: 145, borderRadius: 16, marginBottom: 14 },
  pondTop: { flexDirection: "row", alignItems: "center" },
  pondSummary: { flex: 1, paddingVertical: 2 },
  statusLine: { flexDirection: "row", alignItems: "center" },
  statusMark: { marginLeft: 6, fontSize: 16, fontWeight: "900" },
  activeStatus: { color: colors.blue },
  inactiveStatus: { color: colors.red },
  pondActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  editButton: { minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: colors.forest, paddingHorizontal: 12 },
  editText: { color: colors.white, fontWeight: "800", fontSize: 12 },
  deleteButton: { minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: colors.orange, paddingHorizontal: 12 },
  deleteText: { color: colors.white, fontWeight: "800", fontSize: 12 },
  pondName: { color: colors.text, fontWeight: "900", fontSize: 17 },
  detail: { color: colors.muted, marginTop: 4 },
  pondStats: { flexDirection: "row", gap: 26, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 14, paddingTop: 12 },
  pondStat: { minWidth: 80 },
  statNumber: { color: colors.navy, fontWeight: "900", fontSize: 15, marginTop: 3 },
  modalBackdrop: { flex: 1, backgroundColor: colors.backdrop, justifyContent: "flex-end" },
  modal: { height: "88%", backgroundColor: colors.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, paddingTop: 24, borderTopWidth: 3, borderTopColor: colors.forest },
  modalContent: { flexGrow: 1, paddingBottom: 24 },
  modalTitle: { color: colors.navy, fontSize: 24, fontWeight: "900", marginBottom: 16 },
  row: { flexDirection: "row" },
});
