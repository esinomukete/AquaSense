import React, { useEffect, useMemo, useState } from "react";
import { Alert, Animated, AppState, Easing, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Path } from "react-native-svg";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "../../src/components";
import { PhotoActionsSheet, PhotoFrame, usePhotoPicker } from "../../src/Photos";
import { Icon } from "../../src/Icon";
import { Text } from "../../src/AppText";
import { useApp } from "../../src/AppContext";
import { useTabBarScrollHandler } from "../../src/TabBarScrollContext";
import { fonts, useColors } from "../../src/theme";
import type { ColorPalette } from "../../src/theme";
import type { FarmRecord } from "../../src/types";

function getTimeOfDay(hour: number) {
  if (hour >= 5 && hour < 12) return "MORNING";
  if (hour >= 12 && hour < 17) return "AFTERNOON";
  if (hour >= 17 && hour < 21) return "EVENING";
  return "NIGHT";
}

function getReadingStreak(records: FarmRecord[]) {
  const readingDays = new Set(
    records
      .filter((record) => record.type === "pond-reading")
      .map((record) => {
        const date = new Date(record.createdAt);
        if (Number.isNaN(date.getTime())) return null;
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      })
      .filter((day): day is string => day !== null),
  );
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  const keyForDate = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  if (!readingDays.has(keyForDate(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (readingDays.has(keyForDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function WaterRing({ progress, tracked, total }: { progress: number; tracked: number; total: number }) {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [wave] = useState(() => new Animated.Value(0));
  const [waveBack] = useState(() => new Animated.Value(0));
  const translateX = wave.interpolate({ inputRange: [0, 1], outputRange: [0, -160] });
  const translateY = wave.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -1.2, 0, 1.2, 0] });
  const translateXBack = waveBack.interpolate({ inputRange: [0, 1], outputRange: [0, -160] });
  const translateYBack = waveBack.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 1.5, 0, -1.5, 0] });

  useEffect(() => {
    const animations = [
      Animated.loop(Animated.timing(wave, {
        toValue: 1,
        duration: 4600,
        easing: Easing.linear,
        useNativeDriver: true,
      })),
      Animated.loop(Animated.timing(waveBack, {
        toValue: 1,
        duration: 6100,
        easing: Easing.linear,
        useNativeDriver: true,
      })),
    ];
    animations.forEach((animation) => animation.start());
    return () => animations.forEach((animation) => animation.stop());
  }, [wave, waveBack]);

  const waveTop = `${(1 - progress) * 100 - 13.33}%`;

  return (
    <View style={styles.ring}>
      <Svg width={140} height={140} viewBox="0 0 140 140">
        <Circle cx="70" cy="70" r="64" fill={colors.white} stroke={colors.blueLight} strokeWidth="8" />
      </Svg>
      <View style={styles.ringInterior}>
        <View style={[styles.ringWater, { height: `${progress * 100}%` }]} />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ringWave,
            { top: waveTop, opacity: progress > 0 ? 0.42 : 0, transform: [{ translateX: translateXBack }, { translateY: translateYBack }] },
          ]}
        >
          <Svg width={480} height={32} viewBox="0 0 480 32">
            <Path d={WATER_WAVE_PATH} fill={colors.blueLight} />
          </Svg>
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ringWave,
            { top: waveTop, opacity: progress > 0 ? 1 : 0, transform: [{ translateX }, { translateY }] },
          ]}
        >
          <Svg width={480} height={32} viewBox="0 0 480 32">
            <Path d={WATER_WAVE_PATH} fill={colors.forest} />
          </Svg>
        </Animated.View>
        <View style={styles.ringCopy}>
          <Text style={[styles.ringValue, progress > 0.2 && styles.ringValueOnWater]}>{total ? `${tracked}/${total}` : "—"}</Text>
          <Text style={[styles.ringCaption, progress > 0.2 && styles.ringValueOnWater]}>ponds tracked</Text>
        </View>
      </View>
    </View>
  );
}

const WATER_WAVE_PATH = "M0 16 C20 5 60 5 80 16 C100 27 140 27 160 16 C180 5 220 5 240 16 C260 27 300 27 320 16 C340 5 380 5 400 16 C420 27 460 27 480 16 V32 H0Z";

export default function Home() {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { user, farm, ponds, alerts, records, saveFarm } = useApp();
  const insets = useSafeAreaInsets();
  const onTabBarScroll = useTabBarScrollHandler();
  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const photoPicker = usePhotoPicker(async (photoUri) => {
    if (!farm) throw new Error("Complete farm setup before adding a farm photo.");
    await saveFarm({ ...farm, photoUri });
    setPhotoSheetOpen(false);
  });
  const unread = alerts.filter((item) => !item.read).length;
  const fishTotal = ponds.reduce((sum, pond) => sum + pond.fishCount, 0);
  const readingStreak = getReadingStreak(records);
  const [timeOfDay, setTimeOfDay] = useState(() => getTimeOfDay(new Date().getHours()));
  const pondIdsWithReadings = new Set(
    records.filter((record) => record.type === "pond-reading").map((record) => record.pondId),
  );
  const trackedPonds = ponds.filter((pond) => pondIdsWithReadings.has(pond.id)).length;
  const progress = ponds.length ? trackedPonds / ponds.length : 0;
  const latestReading = records.find((record) => record.type === "pond-reading");
  const latestPond = latestReading ? ponds.find((pond) => pond.id === latestReading.pondId) : undefined;
  const latestValue = latestReading?.ph
    ? `pH ${latestReading.ph}`
    : latestReading?.temperature
      ? `${latestReading.temperature}°C`
      : "No data";
  const latestTime = latestReading
    ? new Date(latestReading.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "No readings";
  const displayName = user?.fullName?.trim() || farm?.name || "Farmer";
  const firstName = displayName.split(/\s+/)[0];

  useEffect(() => {
    const refreshTimeOfDay = () => setTimeOfDay(getTimeOfDay(new Date().getHours()));
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refreshTimeOfDay();
    });
    return () => subscription.remove();
  }, []);

  const removeFarmPhoto = async () => {
    if (!farm) return;
    try {
      await saveFarm({ ...farm, photoUri: undefined });
      setPhotoSheetOpen(false);
    } catch (error) {
      Alert.alert("Unable to remove photo", error instanceof Error ? error.message : "Please try again.");
    }
  };

  return (
    <View style={styles.page}>
      <ScrollView
        style={styles.scroll}
        onScroll={onTabBarScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 2, paddingBottom: Math.max(insets.bottom, 14) + 112 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Alerts${unread ? `, ${unread} unread` : ""}`}
              onPress={() => router.push("/(tabs)/alerts")}
              style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
            >
              <Icon name="alerts" size={19} color={colors.blue} />
              {unread > 0 ? <View style={styles.notificationDot} /> : null}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Profile and settings"
              onPress={() => router.push("/profile")}
              style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
            >
              <Icon name="settings" size={19} color={colors.blue} />
            </Pressable>
          </View>
        </View>

        <Card style={styles.welcomeCard}>
          <View style={styles.welcomeCopy}>
            <Text numberOfLines={1} style={styles.welcomeTitle}>Welcome back, {firstName}!</Text>
            <Text numberOfLines={1} style={styles.welcomeDetail}>
              {farm?.name ? `${timeOfDay.charAt(0)}${timeOfDay.slice(1).toLowerCase()} check · ${farm.name}` : `${timeOfDay.charAt(0)}${timeOfDay.slice(1).toLowerCase()} check · Your farm overview is ready.`}
            </Text>
          </View>
          <View style={styles.welcomeIcon}><Icon name="ponds" size={21} color={colors.white} /></View>
        </Card>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={farm?.photoUri ? "Edit farm photo" : "Add farm photo"}
          onPress={() => setPhotoSheetOpen(true)}
          style={({ pressed }) => [styles.farmPhotoCard, pressed && styles.pressed]}
        >
          <PhotoFrame
            photoUri={farm?.photoUri}
            placeholder="Add farm photo"
            style={styles.farmPhotoFrame}
          />
          {farm?.photoUri ? (
            <>
              <LinearGradient
                pointerEvents="none"
                colors={["transparent", colors.photoShade]}
                style={styles.farmPhotoShade}
              />
              <Text numberOfLines={1} style={styles.farmPhotoName}>{farm.name || "Your farm"}</Text>
            </>
          ) : null}
        </Pressable>

        <View style={styles.monitoringRow}>
          <View style={styles.progressColumn}>
            <WaterRing progress={progress} tracked={trackedPonds} total={ponds.length} />
            <Text style={styles.progressTitle}>Ponds with readings</Text>
            <View style={styles.streakBadge}>
              <Icon name="water" size={19} color={colors.blue} />
              <Text style={styles.streakText}>{readingStreak} day{readingStreak === 1 ? "" : "s"} streak</Text>
            </View>
          </View>
          <View style={styles.summaryColumn}>
            <Card style={styles.readingCard}>
              <View style={styles.summaryCardTop}>
                <Text style={styles.monitoringLabel}>LATEST READING</Text>
                <View style={styles.orangeLine} />
              </View>
              <View style={styles.summaryCardMain}>
                <View style={styles.readingIcon}><Icon name="water" size={18} color={colors.blue} /></View>
                <View style={styles.summaryValueCopy}>
                  <Text style={styles.summaryValue}>{latestValue}</Text>
                  <Text numberOfLines={1} style={styles.summarySub}>{latestPond?.name || latestTime}</Text>
                </View>
              </View>
            </Card>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/ponds")}
              style={({ pressed }) => [styles.pondCountPressable, pressed && styles.pressed]}
            >
              <Card style={styles.pondCountCard}>
                <View style={styles.pondCountCopy}>
                  <Text style={styles.monitoringLabel}>FISH STOCKED</Text>
                  <Text style={styles.summaryValue}>{fishTotal.toLocaleString()}</Text>
                </View>
                <View style={styles.pondCountIcon}><Icon name="fish" size={17} color={colors.text} /></View>
              </Card>
            </Pressable>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/(tabs)/ponds")}
          style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}
        >
          <Text style={styles.primaryActionText}>View ponds</Text>
        </Pressable>
        <Text style={styles.helper}>
          {ponds.length
            ? `${trackedPonds} of ${ponds.length} ponds have saved water readings.`
            : "Add your first pond to start tracking farm conditions."}
        </Text>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Farm overview</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push("/(tabs)/insights")}>
            <Text style={styles.seeAll}>View stats</Text>
          </Pressable>
        </View>
        <View style={styles.overviewCards}>
          <Pressable style={styles.overviewCardPressable} onPress={() => router.push("/(tabs)/ponds")}>
            <Card style={styles.overviewCard}>
              <View style={styles.overviewIcon}><Icon name="ponds" size={18} color={colors.blue} /></View>
              <Text style={styles.overviewValue}>{ponds.length}</Text>
              <Text style={styles.overviewLabel}>Ponds</Text>
            </Card>
          </Pressable>
          <Pressable style={styles.overviewCardPressable} onPress={() => router.push("/(tabs)/treatment")}>
            <Card style={styles.overviewCard}>
              <View style={styles.overviewIcon}><Icon name="treatment" size={18} color={colors.blue} /></View>
              <Text style={styles.overviewValue}>{farm?.waterSources?.length || 0}</Text>
              <Text style={styles.overviewLabel}>Water sources</Text>
            </Card>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/(tabs)/treatment")}
          style={({ pressed }) => [pressed && styles.pressed]}
        >
          <Card style={styles.treatmentCard}>
            <View style={styles.treatmentIcon}><Icon name="treatment" size={20} color={colors.blue} /></View>
            <View style={styles.treatmentCopy}>
              <Text style={styles.treatmentTitle}>Treatment plant</Text>
              <Text style={styles.treatmentDetail}>Open source and treatment-stage monitoring</Text>
            </View>
            <Icon name="back" size={17} color={colors.muted} />
          </Card>
        </Pressable>

        {alerts.length > 0 ? (
          <Pressable accessibilityRole="button" onPress={() => router.push("/(tabs)/alerts")}>
            <Card style={styles.alertCard}>
              <View style={styles.alertCopy}>
                <Text style={styles.summaryLabel}>RECENT ALERT</Text>
                <Text numberOfLines={1} style={styles.alertTitle}>{alerts[0].title}</Text>
              </View>
              {unread > 0 ? <View style={styles.alertCount}><Text style={styles.alertCountText}>{unread}</Text></View> : null}
            </Card>
          </Pressable>
        ) : null}
      </ScrollView>
      <PhotoActionsSheet
        visible={photoSheetOpen}
        busy={photoPicker.busy}
        onClose={() => setPhotoSheetOpen(false)}
        onTakePhoto={() => { setPhotoSheetOpen(false); void photoPicker.takePhoto(); }}
        onChooseFromGallery={() => { setPhotoSheetOpen(false); void photoPicker.chooseFromGallery(); }}
        onRemove={farm?.photoUri ? () => { void removeFarmPhoto(); } : undefined}
      />
    </View>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  container: { paddingHorizontal: 20 },
  header: { minHeight: 58, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", marginHorizontal: -20, marginBottom: 18, paddingHorizontal: 20, backgroundColor: colors.blue, borderBottomWidth: 3, borderBottomColor: colors.forest, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  headerActions: { flexDirection: "row", gap: 10 },
  headerButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.forest, shadowColor: colors.blue, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 2 },
  notificationDot: { position: "absolute", right: 7, top: 6, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.orange, borderWidth: 1, borderColor: colors.white },
  pressed: { opacity: 0.83, transform: [{ scale: 0.98 }] },
  welcomeCard: { minHeight: 74, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, paddingHorizontal: 16, marginBottom: 14, borderRadius: 18, backgroundColor: colors.blue, borderColor: colors.forest },
  welcomeCopy: { flex: 1, marginRight: 10 },
  welcomeTitle: { color: colors.white, fontSize: 15, fontWeight: "600" },
  welcomeDetail: { color: colors.white, fontFamily: fonts.label, fontSize: 11, marginTop: 3 },
  welcomeIcon: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 21, backgroundColor: colors.forest, borderWidth: 1, borderColor: colors.white },
  farmPhotoCard: { height: 140, overflow: "hidden", borderRadius: 20, marginBottom: 15, backgroundColor: colors.blueLight },
  farmPhotoFrame: { ...StyleSheet.absoluteFill, borderRadius: 20 },
  farmPhotoShade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 76 },
  farmPhotoName: { position: "absolute", bottom: 14, left: 16, right: 16, color: colors.white, fontSize: 17, fontWeight: "700" },
  monitoringRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  progressColumn: { width: 140, alignItems: "center" },
  ring: { width: 140, height: 140, alignItems: "center", justifyContent: "center" },
  ringInterior: { position: "absolute", left: 10, top: 10, width: 120, height: 120, overflow: "hidden", borderRadius: 60, backgroundColor: colors.white },
  ringWater: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.blue },
  ringWave: { position: "absolute", left: -60, width: 480, height: 32 },
  ringCopy: { position: "absolute", left: 0, right: 0, bottom: 22, alignItems: "center" },
  ringValue: { color: colors.navy, fontSize: 17, lineHeight: 22, fontWeight: "500" },
  ringValueOnWater: { color: colors.white },
  ringCaption: { color: colors.muted, fontFamily: fonts.label, fontSize: 8, marginTop: 1 },
  progressTitle: { color: colors.muted, fontFamily: fonts.label, fontSize: 9, marginTop: 3 },
  streakBadge: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  streakText: { color: colors.blue, fontFamily: fonts.label, fontSize: 15, fontWeight: "600" },
  summaryColumn: { flex: 1, flexDirection: "column", alignItems: "center", gap: 8, marginLeft: -8 },
  pondCountPressable: { width: 144, height: 96, marginRight: -16 },
  readingCard: { width: 144, height: 96, marginRight: -16, justifyContent: "center", paddingHorizontal: 8, paddingVertical: 7, borderRadius: 14 },
  summaryCardTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  summaryLabel: { color: colors.muted, fontSize: 8, fontWeight: "600", letterSpacing: 0.3 },
  monitoringLabel: { color: colors.muted, fontSize: 10, fontWeight: "600", letterSpacing: 0.2 },
  orangeLine: { width: 16, height: 2, borderRadius: 2, backgroundColor: colors.amber },
  summaryCardMain: { flexDirection: "row", alignItems: "center", marginTop: 6, gap: 7 },
  readingIcon: { width: 23, height: 23, alignItems: "center", justifyContent: "center", borderRadius: 7, backgroundColor: colors.blueLight },
  summaryValueCopy: { flex: 1 },
  summaryValue: { color: colors.navy, fontSize: 16, fontWeight: "700" },
  summarySub: { color: colors.muted, fontFamily: fonts.label, fontSize: 11, marginTop: 1 },
  pondCountCard: { width: 144, height: 96, alignItems: "center", justifyContent: "center", padding: 8, borderRadius: 14 },
  pondCountCopy: { alignItems: "center" },
  pondCountIcon: { position: "absolute", top: 8, right: 8 },
  primaryAction: { width: 184, minHeight: 48, alignSelf: "center", alignItems: "center", justifyContent: "center", marginTop: 4, borderRadius: 14, backgroundColor: colors.blue, borderWidth: 1, borderColor: colors.forest, shadowColor: colors.blue, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.18, shadowRadius: 10, elevation: 3 },
  primaryActionText: { color: colors.white, fontSize: 14, fontWeight: "600" },
  helper: { maxWidth: 290, alignSelf: "center", marginTop: 9, marginBottom: 10, color: colors.muted, textAlign: "center", fontFamily: fonts.label, fontSize: 10, lineHeight: 16 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 10, marginBottom: 9 },
  sectionTitle: { color: colors.navy, fontSize: 16, fontWeight: "700" },
  seeAll: { color: colors.blue, fontSize: 11, fontWeight: "600" },
  overviewCards: { flexDirection: "row", gap: 11, marginBottom: 12 },
  overviewCardPressable: { flex: 1 },
  overviewCard: { minHeight: 90, borderRadius: 16, padding: 10 },
  overviewIcon: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: colors.blueLight },
  overviewValue: { color: colors.navy, fontSize: 17, fontWeight: "700", marginTop: 5 },
  overviewLabel: { color: colors.muted, fontFamily: fonts.label, fontSize: 10 },
  treatmentCard: { flexDirection: "row", alignItems: "center", padding: 13, marginBottom: 10, borderRadius: 16 },
  treatmentIcon: { width: 38, height: 38, alignItems: "center", justifyContent: "center", marginRight: 11, borderRadius: 12, backgroundColor: colors.blueLight },
  treatmentCopy: { flex: 1 },
  treatmentTitle: { color: colors.orange, fontSize: 14, fontWeight: "700" },
  treatmentDetail: { color: colors.muted, fontFamily: fonts.label, fontSize: 9, marginTop: 2 },
  alertCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 13, marginBottom: 10, borderRadius: 16 },
  alertCopy: { flex: 1 },
  alertTitle: { color: colors.navy, fontSize: 12, fontWeight: "600", marginTop: 4 },
  alertCount: { minWidth: 24, height: 24, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: colors.red },
  alertCountText: { color: colors.white, fontSize: 10, fontWeight: "700" },
});
