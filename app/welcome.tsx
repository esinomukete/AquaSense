import React, { useRef, useState } from "react";
import { Dimensions, FlatList, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Text } from "../src/AppText";
import { Button } from "../src/components";
import { useColors } from "../src/theme";
import type { ColorPalette } from "../src/theme";

const { width } = Dimensions.get("window");
const slides = [
  { title: "Watch every pond", detail: "Keep pond conditions, stocking, feeding and fish health in one place." },
  { title: "Record water quality", detail: "Track manual readings and prepare your farm for future sensor connections." },
  { title: "Act with confidence", detail: "Review alerts and farm reports so every activity stays organised." },
];

export default function Welcome() {
  const colors = useColors();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const [page, setPage] = useState(0);
  const list = useRef<FlatList>(null);
  const next = () => page < slides.length - 1 ? list.current?.scrollToIndex({ index: page + 1, animated: true }) : router.push("/auth");
  return (
    <LinearGradient colors={[colors.background, colors.blueLight]} style={styles.container}>
      <FlatList ref={list} data={slides} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))} keyExtractor={(item) => item.title} renderItem={({ item }) => (
        <View style={[styles.slide, { width }]}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.detail}>{item.detail}</Text>
        </View>
      )} />
      <View style={styles.footer}>
        <View style={styles.dots}>{slides.map((_, index) => <View key={index} style={[styles.dot, page === index && styles.activeDot]} />)}</View>
        <Button title={page === slides.length - 1 ? "Get started" : "Continue"} onPress={next} />
      </View>
    </LinearGradient>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  container: { flex: 1 },
  slide: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 34, transform: [{ translateY: -8 }] },
  title: { color: colors.navy, fontSize: 31, fontWeight: "900", textAlign: "center" },
  detail: { color: colors.muted, fontSize: 16, lineHeight: 24, textAlign: "center", marginTop: 14 },
  footer: { paddingHorizontal: 24, paddingBottom: 42, gap: 18 },
  dots: { flexDirection: "row", justifyContent: "flex-start", gap: 7, marginLeft: -48 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.forest },
  activeDot: { width: 24, backgroundColor: colors.orange, borderColor: colors.orange },
});
