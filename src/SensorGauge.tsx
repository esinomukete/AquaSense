import React, { useEffect, useMemo, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Card } from "./components";
import { Text } from "./AppText";
import { fonts, useColors } from "./theme";
import type { ColorPalette } from "./theme";

type Range = readonly [number, number];
export type SensorKey = "oxygen" | "ph" | "turbidity" | "temperature" | "conductivity";
export type SensorStatus = "Good" | "Warning" | "Critical" | "Unknown" | "Not connected";

type SensorThreshold = {
  label: string;
  unit: string;
  min: number;
  max: number;
  good?: Range;
  warnings: readonly Range[];
  decimals: number;
};

export const SENSOR_THRESHOLDS: Record<SensorKey, SensorThreshold> = {
  oxygen: { label: "Dissolved Oxygen", unit: "mg/L", min: 0, max: 20, good: [5, 20], warnings: [[3, 5]], decimals: 1 },
  ph: { label: "pH", unit: "pH", min: 0, max: 14, good: [6.5, 8.5], warnings: [[6, 6.5], [8.5, 9]], decimals: 1 },
  turbidity: { label: "Turbidity", unit: "NTU", min: 0, max: 100, good: [0, 50], warnings: [[50, 75]], decimals: 0 },
  temperature: { label: "Temperature", unit: "°C", min: 0, max: 40, good: [24, 30], warnings: [[20, 24], [30, 34]], decimals: 0 },
  conductivity: { label: "Electrical conductivity", unit: "µS/cm", min: 0, max: 5000, warnings: [], decimals: 0 },
};

export function getSensorStatus(sensor: SensorKey, value: number, connected: boolean): SensorStatus {
  if (!connected) return "Not connected";
  const threshold = SENSOR_THRESHOLDS[sensor];
  if (!threshold.good) return "Unknown";
  if (value >= threshold.good[0] && value <= threshold.good[1]) return "Good";
  if (threshold.warnings.some(([min, max]) => value >= min && value <= max)) return "Warning";
  return "Critical";
}

function pointAt(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: 90 + radius * Math.cos(radians), y: 83 + radius * Math.sin(radians) };
}

function arcPath(start: number, sweep: number, radius: number) {
  const first = pointAt(start, radius);
  const last = pointAt(start + sweep, radius);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${first.x} ${first.y} A ${radius} ${radius} 0 ${largeArc} 1 ${last.x} ${last.y}`;
}

function getStatusColor(status: SensorStatus, colors: ColorPalette) {
  if (status === "Good") return colors.green;
  if (status === "Warning") return colors.amber;
  if (status === "Critical") return colors.red;
  return colors.muted;
}

export function SensorGauge({
  sensor,
  value,
  connected,
  detail,
}: {
  sensor: SensorKey;
  value: number;
  connected: boolean;
  detail?: string;
}) {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const config = SENSOR_THRESHOLDS[sensor];
  const status = getSensorStatus(sensor, value, connected);
  const fraction = Math.max(0, Math.min(1, (value - config.min) / (config.max - config.min)));
  const [needleValue] = useState(() => new Animated.Value(0));
  const needleRotation = needleValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["-120deg", "120deg"],
  });
  const tickPaths = Array.from({ length: 11 }, (_, index) => {
    const angle = 150 + (240 * index) / 10;
    const inner = pointAt(angle, 55);
    const outer = pointAt(angle, 63);
    return `M ${inner.x} ${inner.y} L ${outer.x} ${outer.y}`;
  });

  useEffect(() => {
    const animation = Animated.timing(needleValue, {
      toValue: connected ? fraction : 0,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [connected, fraction, needleValue]);

  const statusColor = getStatusColor(status, colors);
  const valueText = connected ? value.toFixed(config.decimals) : "0";
  const displayValue = connected ? `${valueText} ${config.unit}` : "—";

  return (
    <Card style={styles.card}>
      <Text style={styles.sensorName}>{config.label}</Text>
      <View style={styles.gauge}>
        <Svg width={164} height={126} viewBox="0 0 180 138">
          <Path d={arcPath(150, 240, 66)} fill="none" stroke={colors.blueLight} strokeWidth={10} strokeLinecap="round" />
          {connected && fraction > 0 ? (
            <Path d={arcPath(150, 240 * fraction, 66)} fill="none" stroke={statusColor} strokeWidth={10} strokeLinecap="round" />
          ) : null}
          {tickPaths.map((path, index) => (
            <Path key={index} d={path} fill="none" stroke={colors.muted} strokeWidth={index % 5 === 0 ? 2 : 1} />
          ))}
        </Svg>
        <Animated.View style={[styles.needlePivot, { transform: [{ rotate: needleRotation }] }]}>
          <View style={styles.needle} />
        </Animated.View>
        <View style={styles.hub} />
        <Text style={styles.value}>{displayValue}</Text>
        <Text style={[styles.minimum, styles.endpointLabel]}>{config.min}</Text>
        <Text style={[styles.maximum, styles.endpointLabel]}>{config.max}</Text>
      </View>
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        <Text style={[styles.statusText, { color: statusColor }]}>{status}</Text>
      </View>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </Card>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  card: { width: "48.5%", minHeight: 208, paddingHorizontal: 8, paddingTop: 13, paddingBottom: 10, borderRadius: 16, alignItems: "center" },
  sensorName: { width: "100%", color: colors.navy, fontFamily: fonts.semibold, fontSize: 11, textAlign: "center" },
  detail: { color: colors.muted, fontSize: 10, lineHeight: 14, marginTop: 5, textAlign: "center" },
  gauge: { width: 164, height: 126, marginTop: 2, alignItems: "center" },
  needlePivot: { position: "absolute", left: 82, top: 76, width: 0, height: 0 },
  needle: { position: "absolute", left: -1.5, top: -43, width: 3, height: 43, borderRadius: 2, backgroundColor: colors.navy },
  hub: { position: "absolute", left: 75, top: 69, width: 14, height: 14, borderRadius: 7, borderWidth: 3, borderColor: colors.white, backgroundColor: colors.navy },
  value: { position: "absolute", left: 0, right: 0, top: 89, color: colors.navy, fontSize: 15, fontWeight: "800", textAlign: "center" },
  endpointLabel: { position: "absolute", top: 105, color: colors.muted, fontFamily: fonts.label, fontSize: 9 },
  minimum: { left: 13 },
  maximum: { right: 13 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: -4 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontFamily: fonts.label, fontSize: 10, fontWeight: "700" },
});
