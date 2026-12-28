import React, { useEffect, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Text } from "../src/AppText";
import { useApp } from "../src/AppContext";
import { useColors } from "../src/theme";
import type { ColorPalette } from "../src/theme";

export default function Splash() {
  const colors = useColors();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { ready, signedIn, onboarded } = useApp();
  const [progress] = useState(() => new Animated.Value(0));
  const [startedAt] = useState(() => Date.now());

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 4000,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      if (!signedIn) router.replace("/welcome");
      else if (!onboarded) router.replace("/farm");
      else router.replace("/(tabs)");
    }, Math.max(0, 4000 - (Date.now() - startedAt)));
    return () => clearTimeout(timer);
  }, [ready, signedIn, onboarded, startedAt]);

  return (
    <LinearGradient colors={[colors.blue, colors.forest, colors.blue]} style={styles.container}>
      <Animated.View style={[styles.logo, {
        opacity: progress.interpolate({ inputRange: [0, 0.16, 1], outputRange: [0, 1, 1] }),
        transform: [
          { translateY: -8 },
          { scale: progress.interpolate({
            inputRange: [0, 0.18, 0.72, 1],
            outputRange: [0.72, 1.06, 0.98, 1],
          }) },
        ],
      }]}>
        <View style={styles.logoMark}>
          <Animated.View
            style={[
              styles.wave,
              {
                opacity: progress.interpolate({ inputRange: [0, 0.16, 1], outputRange: [0, 0.8, 0.45] }),
                transform: [{ scale: progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.72, 1.08, 0.94] }) }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.waveSmall,
              {
                transform: [{ scale: progress.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0.82, 1.04, 0.94] }) }],
              },
            ]}
          />
        </View>
        <Text style={styles.name} headingBackground="none">AquaSense</Text>
        <Text style={styles.tagline}>At Your Fingertips</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  logo: { alignItems: "center" },
  logoMark: { width: 150, height: 150, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  wave: { position: "absolute", width: 124, height: 124, borderRadius: 62, borderWidth: 12, borderColor: colors.orange },
  waveSmall: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.greenLight, borderWidth: 2, borderColor: colors.white },
  name: { color: colors.white, fontSize: 38, fontWeight: "900", letterSpacing: 1 },
  tagline: { color: colors.white, fontSize: 15, marginTop: 8, letterSpacing: 1.5 },
});
