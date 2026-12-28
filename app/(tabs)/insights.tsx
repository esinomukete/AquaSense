import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Card, Empty } from "../../src/components";
import { Text } from "../../src/AppText";
import { useApp } from "../../src/AppContext";
import { useTabBarScrollHandler } from "../../src/TabBarScrollContext";
import { fonts, useColors } from "../../src/theme";
import type { ColorPalette } from "../../src/theme";
import type { FarmRecord } from "../../src/types";

type DaySummary = {
  date: Date;
  readings: number;
};

const RANGE_OPTIONS = [7, 14, 21, 28, 30];

function isSameDay(left: Date, right: Date) {
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate();
}

function summarizeDays(records: FarmRecord[], range: number): DaySummary[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: range }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (range - 1 - index));
    return { date, readings: 0 };
  });
  const readingsByDay = new Map<string, DaySummary>();
  days.forEach((day) => {
    readingsByDay.set(`${day.date.getFullYear()}-${day.date.getMonth()}-${day.date.getDate()}`, day);
  });
  records.forEach((record) => {
    if (record.type !== "pond-reading") return;
    const created = new Date(record.createdAt);
    if (Number.isNaN(created.getTime())) return;
    const day = readingsByDay.get(`${created.getFullYear()}-${created.getMonth()}-${created.getDate()}`);
    if (day) day.readings += 1;
  });
  return days;
}

function describeReading(record: FarmRecord) {
  if (record.ph) return `pH ${record.ph}`;
  if (record.temperature) return `${record.temperature}°C`;
  if (record.dissolvedOxygen) return `${record.dissolvedOxygen} mg/L oxygen`;
  return "Water reading";
}

export default function Insights() {
  const colors = useColors();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { ponds, records } = useApp();
  const onTabBarScroll = useTabBarScrollHandler();
  const [range, setRange] = React.useState(7);
  const [rangePickerOpen, setRangePickerOpen] = React.useState(false);
  const days = summarizeDays(records, range);
  const readingRecords = records.filter((record) => record.type === "pond-reading");
  const maxCount = Math.max(1, ...days.map((day) => day.readings));
  const startDate = days[0]?.date;
  const endDate = new Date();
  endDate.setHours(0, 0, 0, 0);
  endDate.setDate(endDate.getDate() + 1);
  const history = readingRecords.filter((record) => {
    const created = new Date(record.createdAt);
    return !Number.isNaN(created.getTime()) && startDate && created >= startDate && created < endDate;
  }).slice(0, 7);
  const pondName = (id: string) => ponds.find((pond) => pond.id === id)?.name || "Farm record";

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false} onScroll={onTabBarScroll} scrollEventThrottle={16}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.eyebrow}>FARM PERFORMANCE</Text>
          <Text style={styles.title}>Statistics</Text>
          <Text style={styles.subtitle}>Track water readings over time</Text>
        </View>
        <View style={styles.headingBadge}><Text style={styles.headingBadgeText}>{readingRecords.length}</Text></View>
      </View>

      <Card style={styles.chartCard}>
        <View style={styles.cardHeading}>
          <View>
            <Text style={styles.cardTitle}>Water readings</Text>
            <Text style={styles.cardSubtitle}>Daily readings over the selected period</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose statistics date range"
            accessibilityState={{ expanded: rangePickerOpen }}
            onPress={() => setRangePickerOpen((open) => !open)}
            style={({ pressed }) => [styles.rangeButton, pressed && styles.rangeButtonPressed]}
          >
            <Text style={styles.rangeButtonText}>{range} days  v</Text>
          </Pressable>
        </View>
        {rangePickerOpen ? (
          <View style={styles.rangeOptions}>
            {RANGE_OPTIONS.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: range === option }}
                onPress={() => {
                  setRange(option);
                  setRangePickerOpen(false);
                }}
                style={[styles.rangeOption, range === option && styles.rangeOptionSelected]}
              >
                <Text style={[styles.rangeOptionText, range === option && styles.rangeOptionTextSelected]}>{option} days</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        <View style={styles.chartArea}>
          <View style={styles.chartGridLine} />
          <ScrollView style={styles.chartScroll} horizontal showsHorizontalScrollIndicator={false}>
            <View style={[styles.chartColumns, { width: range === 7 ? "100%" : range * 37 }]}>
              {days.map((day) => {
                const scale = 82 / maxCount;
                return (
                  <View key={day.date.toISOString()} style={[styles.dayColumn, range > 7 && styles.wideDayColumn]}>
                    <View style={styles.barStack}>
                      <View style={[styles.barSegment, styles.readingBar, { height: day.readings * scale }]} />
                      {!day.readings ? <View style={styles.emptyBar} /> : null}
                    </View>
                    <Text style={styles.dayLabel}>
                      {day.date.toLocaleDateString(undefined, range === 7 ? { weekday: "short" } : { day: "numeric" })}
                    </Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
        <View style={styles.legend}>
          <View style={styles.legendItem}><View style={[styles.legendDot, styles.readingBar]} /><Text style={styles.legendText}>Water readings</Text></View>
        </View>
      </Card>

      <View style={styles.summaryRow}>
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{ponds.length}</Text>
          <Text style={styles.summaryLabel}>Ponds</Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{records.filter((record) => record.type === "pond-reading").length}</Text>
          <Text style={styles.summaryLabel}>Water readings</Text>
        </Card>
      </View>

      <View style={styles.historyHeading}>
        <Text style={styles.sectionTitle}>History</Text>
        <Text style={styles.historyColumns}>TYPE · VALUE</Text>
      </View>
      {history.length ? history.map((record) => {
        const date = new Date(record.createdAt);
        const time = Number.isNaN(date.getTime())
          ? "Saved locally"
          : date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
        const dateLabel = Number.isNaN(date.getTime())
          ? ""
          : isSameDay(date, new Date())
            ? "Today"
            : date.toLocaleDateString(undefined, { month: "short", day: "2-digit" });
        return (
          <Card key={record.id} style={styles.historyRow}>
            <View style={styles.historyCopy}>
              <Text style={styles.historyTitle}>{describeReading(record)}</Text>
              <Text numberOfLines={1} style={styles.historyDetail}>{pondName(record.pondId)} · {dateLabel || time}</Text>
            </View>
            <View style={styles.historyRight}>
              <View style={styles.historyLine} />
              <Text style={styles.historyTime}>{time}</Text>
            </View>
          </Card>
        );
      }) : <Empty title="No water readings in this period" detail="Saved water readings from the selected date range will appear here." />}
    </ScrollView>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: 20, paddingTop: 46, paddingBottom: 132 },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  eyebrow: { color: colors.orange, fontFamily: fonts.semibold, fontSize: 10, letterSpacing: 0.6 },
  title: { color: colors.navy, fontSize: 26, fontWeight: "700", marginTop: 3 },
  subtitle: { color: colors.muted, fontFamily: fonts.label, fontSize: 12, marginTop: 3 },
  headingBadge: { minWidth: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, backgroundColor: colors.greenLight, borderWidth: 1, borderColor: colors.forest },
  headingBadgeText: { color: colors.forest, fontSize: 13, fontWeight: "700" },
  chartCard: { padding: 17, borderRadius: 18 },
  cardHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { color: colors.navy, fontSize: 17, fontWeight: "700" },
  cardSubtitle: { color: colors.muted, fontFamily: fonts.label, fontSize: 10, marginTop: 2 },
  rangeButton: { minHeight: 44, justifyContent: "center", paddingHorizontal: 12, borderRadius: 12, backgroundColor: colors.greenLight, borderWidth: 1, borderColor: colors.forest },
  rangeButtonPressed: { opacity: 0.75 },
  rangeButtonText: { color: colors.forest, fontSize: 12, fontWeight: "700" },
  rangeOptions: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 12 },
  rangeOption: { minHeight: 44, justifyContent: "center", paddingHorizontal: 12, borderWidth: 1, borderColor: colors.forest, borderRadius: 12 },
  rangeOptionSelected: { borderColor: colors.orange, backgroundColor: colors.orange },
  rangeOptionText: { color: colors.muted, fontSize: 10, fontWeight: "600" },
  rangeOptionTextSelected: { color: colors.white },
  chartArea: { height: 136, marginTop: 20, position: "relative" },
  chartGridLine: { position: "absolute", top: 13, left: 0, right: 0, borderTopWidth: 1, borderStyle: "dashed", borderColor: colors.border },
  chartScroll: { flex: 1 },
  chartColumns: { height: "100%", flexDirection: "row", justifyContent: "space-around", alignItems: "flex-end" },
  dayColumn: { flex: 1, alignItems: "center", justifyContent: "flex-end", height: "100%" },
  wideDayColumn: { flex: 0, width: 37 },
  barStack: { height: 102, width: 23, justifyContent: "flex-end", alignItems: "center" },
  barSegment: { width: 8, minHeight: 0, borderRadius: 5, marginTop: 2 },
  readingBar: { backgroundColor: colors.blue },
  emptyBar: { height: 3, width: 8, borderRadius: 4, backgroundColor: colors.green },
  dayLabel: { color: colors.muted, fontFamily: fonts.label, fontSize: 9, marginTop: 7 },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 13, marginTop: 3 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendText: { color: colors.muted, fontFamily: fonts.label, fontSize: 9 },
  summaryRow: { flexDirection: "row", gap: 11, marginTop: 12 },
  summaryCard: { flex: 1, minHeight: 79, justifyContent: "center", borderRadius: 16 },
  summaryValue: { color: colors.navy, fontSize: 20, fontWeight: "700" },
  summaryLabel: { color: colors.muted, fontFamily: fonts.label, fontSize: 10, marginTop: 2 },
  historyHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 22, marginBottom: 9 },
  sectionTitle: { color: colors.navy, fontSize: 17, fontWeight: "700" },
  historyColumns: { color: colors.muted, fontSize: 8, fontWeight: "600", letterSpacing: 0.4 },
  historyRow: { minHeight: 66, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8, paddingVertical: 11, paddingHorizontal: 13, borderRadius: 14 },
  historyCopy: { flex: 1, marginRight: 8 },
  historyTitle: { color: colors.navy, fontSize: 12, fontWeight: "600" },
  historyDetail: { color: colors.muted, fontFamily: fonts.label, fontSize: 9, marginTop: 3 },
  historyRight: { alignItems: "flex-end", gap: 6 },
  historyLine: { width: 36, height: 3, borderRadius: 3, backgroundColor: colors.orange },
  historyTime: { color: colors.muted, fontFamily: fonts.label, fontSize: 9 },
});
