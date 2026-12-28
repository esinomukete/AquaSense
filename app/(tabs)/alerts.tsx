import React from "react";
import { ScrollView, StyleSheet } from "react-native";
import { Card, Empty } from "../../src/components";
import { Text } from "../../src/AppText";
import { useApp } from "../../src/AppContext";
import { useTabBarScrollHandler } from "../../src/TabBarScrollContext";
import { useColors } from "../../src/theme";
import type { ColorPalette } from "../../src/theme";

export default function Alerts() {
  const colors = useColors();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { alerts, markAlertRead } = useApp();
  const onTabBarScroll = useTabBarScrollHandler();
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.container} onScroll={onTabBarScroll} scrollEventThrottle={16}>
      <Text style={styles.title}>Alerts centre</Text>
      <Text style={styles.subtitle}>Read and review local farm notifications</Text>
      {alerts.length === 0 ? <Empty title="No alerts" detail="Manual records and maintenance reminders will appear here." /> : alerts.map((item) => {
        return <Card key={item.id} style={{ ...styles.alert, ...(item.read ? {} : styles.unread) }}><Text style={styles.category}>{item.category}</Text><Text style={styles.alertTitle}>{item.title}</Text><Text style={styles.detail}>{item.detail}</Text><Text onPress={() => markAlertRead(item.id)} style={styles.mark}>{item.read ? "Read" : "Mark as read"}</Text></Card>;
      })}
    </ScrollView>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingTop: 46, paddingBottom: 132 },
  title: { color: colors.navy, fontSize: 28, fontWeight: "900" },
  subtitle: { color: colors.muted, marginTop: 5, marginBottom: 18 },
  alert: { marginBottom: 10 },
  unread: { borderBottomWidth: 2, borderBottomColor: colors.orange, borderLeftColor: colors.orange },
  category: { color: colors.orange, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  alertTitle: { color: colors.text, fontWeight: "900", fontSize: 16, marginTop: 3 },
  detail: { color: colors.muted, lineHeight: 20, marginTop: 5 },
  mark: { color: colors.forest, fontWeight: "800", marginTop: 10, minHeight: 44, textAlignVertical: "center" },
});
