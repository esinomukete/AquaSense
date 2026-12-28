import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Switch, View } from "react-native";
import { router } from "expo-router";
import { Button, Card, Field } from "../src/components";
import { PhotoActionsSheet, PhotoFrame, usePhotoPicker } from "../src/Photos";
import { Icon } from "../src/Icon";
import { Text } from "../src/AppText";
import { useApp } from "../src/AppContext";
import { useTabBarScrollHandler } from "../src/TabBarScrollContext";
import { useColors } from "../src/theme";
import type { ColorPalette } from "../src/theme";
import { KeyboardSafeScreen } from "../src/KeyboardSafeScreen";

export default function Profile() {
  const { user, farm, ponds, signOut, signIn, saveFarm, themeMode, setThemeMode } = useApp();
  const colors = useColors();
  const onTabBarScroll = useTabBarScrollHandler();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [units, setUnits] = useState(user?.units || "Metric");
  const [farmName, setFarmName] = useState(farm?.name || "");
  const [editing, setEditing] = useState(false);
  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const fishTotal = ponds.reduce((sum, pond) => sum + pond.fishCount, 0);
  const photoPicker = usePhotoPicker(async (photoUri) => {
    if (!farm) throw new Error("Complete farm setup before adding a farm photo.");
    await saveFarm({ ...farm, photoUri });
    setPhotoSheetOpen(false);
  });

  const save = async () => {
    if (!user) return;
    await signIn({ ...user, fullName: fullName.trim(), phone: phone.trim(), units });
    if (farm) await saveFarm({ ...farm, name: farmName.trim() || farm.name });
    setEditing(false);
    Alert.alert("Saved", "Your local profile and farm settings are updated.");
  };
  const logout = async () => {
    await signOut();
    router.replace("/welcome");
  };
  const removeFarmPhoto = async () => {
    if (!farm) return;
    try {
      await saveFarm({ ...farm, photoUri: undefined });
      setPhotoSheetOpen(false);
    } catch (error) {
      Alert.alert("Unable to remove photo", error instanceof Error ? error.message : "Please try again.");
    }
  };
  const initials = (user?.fullName || "A").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <KeyboardSafeScreen style={styles.page} contentContainerStyle={styles.container} onScroll={onTabBarScroll}>
      <View style={styles.profileHero}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
          <Icon name="back" size={18} color={colors.white} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={farm?.photoUri ? "Edit farm photo" : "Add farm photo"}
          onPress={() => setPhotoSheetOpen(true)}
          style={styles.farmPhotoButton}
        >
          <PhotoFrame photoUri={farm?.photoUri} placeholder="Add farm photo" style={styles.farmPhoto} />
          <View style={styles.editPhotoBadge}>
            <Icon name="edit" size={13} color={colors.white} />
            <Text style={styles.editPhotoText}>Edit</Text>
          </View>
        </Pressable>
        <View style={styles.avatar}><Text style={styles.initials}>{initials}</Text></View>
        <Text headingBackground="none" style={styles.name}>{user?.fullName || "Farm manager"}</Text>
        <Text style={styles.email}>{user?.email || "Local account"}</Text>
        <Pressable accessibilityRole="button" onPress={() => setEditing((current) => !current)} style={styles.editProfile}>
          <Text style={styles.editProfileText}>{editing ? "Close editor" : "Edit profile"}</Text>
        </Pressable>
      </View>

      <View style={styles.summaryRow}>
        <Card style={[styles.summaryTile, styles.pondTile]}>
          <View style={styles.tileIcon}><Icon name="ponds" size={20} color={colors.blue} /></View>
          <Text style={styles.tileValue}>{ponds.length}</Text>
          <Text style={styles.tileLabel}>Ponds managed</Text>
        </Card>
        <Card style={[styles.summaryTile, styles.stockTile]}>
          <View style={[styles.tileIcon, styles.warmIcon]}><Icon name="fish" size={20} color={colors.amber} /></View>
          <Text style={styles.tileValue}>{fishTotal.toLocaleString()}</Text>
          <Text style={styles.tileLabel}>Fish stocked</Text>
        </Card>
      </View>

      {editing ? (
        <Card style={styles.formCard}>
          <Text style={styles.sectionTitle}>Personal details</Text>
          <Field label="Full name" value={fullName} onChangeText={setFullName} />
          <Field label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <Field label="Measurement units" value={units} onChangeText={(value) => setUnits(value === "Imperial" ? "Imperial" : "Metric")} />
          <Text style={styles.hint}>Choose Metric or Imperial units.</Text>
          <Button title="Save changes" onPress={save} />
        </Card>
      ) : null}

      <Text style={styles.sectionTitle}>Farm settings</Text>
      <Card style={styles.settingsCard}>
        <Field label="Farm name" value={farmName} onChangeText={setFarmName} />
        <Button title="Edit full farm setup" secondary onPress={() => router.push("/farm")} />
      </Card>

      <Text style={styles.sectionTitle}>Appearance</Text>
      <Card style={styles.settingsCard}>
        <View style={styles.appearanceRow}>
          <View style={styles.appearanceCopy}>
            <Text style={styles.appearanceTitle}>Dark mode</Text>
            <Text style={styles.detail}>{themeMode === "dark" ? "On" : "Off"}</Text>
          </View>
          <Switch
            accessibilityLabel="Dark mode"
            value={themeMode === "dark"}
            onValueChange={(enabled) => { void setThemeMode(enabled ? "dark" : "light"); }}
            trackColor={{ false: colors.border, true: colors.blue }}
            thumbColor={colors.onPrimary}
            ios_backgroundColor={colors.border}
          />
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Account</Text>
      <Card style={styles.settingsCard}>
        <Text style={styles.detail}>Country: {user?.country || "Not set"}</Text>
        <Text style={styles.localLabel}>Local demo account</Text>
        <Text style={styles.detail}>No remote authentication or cloud sync is active.</Text>
        <View style={styles.signOut}><Button title="Sign out" secondary onPress={logout} /></View>
      </Card>
      <PhotoActionsSheet
        visible={photoSheetOpen}
        busy={photoPicker.busy}
        onClose={() => setPhotoSheetOpen(false)}
        onTakePhoto={() => { setPhotoSheetOpen(false); void photoPicker.takePhoto(); }}
        onChooseFromGallery={() => { setPhotoSheetOpen(false); void photoPicker.chooseFromGallery(); }}
        onRemove={farm?.photoUri ? () => { void removeFarmPhoto(); } : undefined}
      />
    </KeyboardSafeScreen>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 46, paddingBottom: 36 },
  profileHero: { alignItems: "center", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 22, marginHorizontal: -20, marginBottom: 16, borderRadius: 24, backgroundColor: colors.blue },
  backButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center", alignSelf: "flex-start", borderRadius: 22, backgroundColor: colors.forest, borderWidth: 1, borderColor: colors.white },
  farmPhotoButton: { width: 170, height: 142, marginTop: 6, marginBottom: 4, borderRadius: 20, overflow: "hidden" },
  farmPhoto: { width: "100%", height: "100%", borderRadius: 20 },
  editPhotoBadge: { position: "absolute", right: 8, bottom: 8, flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 15, backgroundColor: colors.forest },
  editPhotoText: { color: colors.white, fontSize: 10, fontWeight: "700" },
  avatar: { width: 112, height: 112, alignItems: "center", justifyContent: "center", marginTop: 6, borderWidth: 5, borderColor: colors.forest, borderRadius: 56, backgroundColor: colors.white },
  initials: { color: colors.blue, fontSize: 30, fontWeight: "700" },
  name: { color: colors.white, fontSize: 21, fontWeight: "700", marginTop: 10 },
  email: { color: colors.white, fontSize: 12, marginTop: 2 },
  editProfile: { minHeight: 44, alignItems: "center", justifyContent: "center", marginTop: 12, paddingHorizontal: 18, borderRadius: 20, backgroundColor: colors.forest, borderWidth: 1, borderColor: colors.white },
  editProfileText: { color: colors.white, fontSize: 11, fontWeight: "600" },
  summaryRow: { flexDirection: "row", gap: 12, marginBottom: 5 },
  summaryTile: { flex: 1, minHeight: 114, borderRadius: 16, padding: 13 },
  pondTile: { backgroundColor: colors.blueLight },
  stockTile: { backgroundColor: colors.amberLight },
  tileIcon: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.forest },
  warmIcon: { backgroundColor: colors.white },
  tileValue: { color: colors.navy, fontSize: 18, fontWeight: "700", marginTop: 5 },
  tileLabel: { color: colors.muted, fontSize: 9, marginTop: 1 },
  sectionTitle: { color: colors.navy, fontSize: 16, fontWeight: "700", marginTop: 18, marginBottom: 9 },
  formCard: { borderRadius: 16 },
  settingsCard: { borderRadius: 16 },
  appearanceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  appearanceCopy: { flex: 1 },
  appearanceTitle: { color: colors.text, fontSize: 14, fontWeight: "700" },
  hint: { color: colors.muted, marginBottom: 8, fontSize: 11 },
  detail: { color: colors.muted, marginTop: 5, lineHeight: 20, fontSize: 12 },
  localLabel: { color: colors.navy, fontWeight: "600", marginTop: 15 },
  signOut: { marginTop: 14 },
});
