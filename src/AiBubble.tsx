import React, { useEffect, useMemo, useState } from "react";
import { Animated, Dimensions, PanResponder, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { router, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "./AppText";
import { Icon } from "./Icon";
import { useApp } from "./AppContext";
import { useColors } from "./theme";
import type { ColorPalette } from "./theme";

const BUBBLE_WIDTH = 104;
const BUBBLE_HEIGHT = 48;
const PANEL_WIDTH = 252;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export default function AiBubble() {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { ready, signedIn, onboarded } = useApp();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [position, setPosition] = useState(() => {
    const window = Dimensions.get("window");
    return { x: Math.max(12, window.width - BUBBLE_WIDTH - 12), y: Math.max(80, window.height - 150) };
  });
  const [pan] = useState(() => new Animated.ValueXY({ x: 0, y: 0 }));
  const [dropProgress] = useState(() => new Animated.Value(0));
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [chatHovered, setChatHovered] = useState(false);
  const [chatFocused, setChatFocused] = useState(false);

  useEffect(() => {
    const animation = Animated.spring(dropProgress, {
      toValue: expanded ? 1 : 0,
      useNativeDriver: true,
      damping: 17,
      stiffness: 190,
    });
    animation.start();
    return () => animation.stop();
  }, [dropProgress, expanded]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_, gesture) =>
          Math.abs(gesture.dx) > 6 || Math.abs(gesture.dy) > 6,
        onPanResponderGrant: () => {
          setExpanded(false);
          pan.setValue({ x: 0, y: 0 });
        },
        onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
          useNativeDriver: false,
        }),
        onPanResponderRelease: (_, gesture) => {
          const minX = 12;
          const maxX = Math.max(minX, width - BUBBLE_WIDTH - 12);
          const minY = Math.max(12, insets.top + 8);
          const maxY = Math.max(minY, height - insets.bottom - BUBBLE_HEIGHT - 20);
          setPosition({
            x: clamp(position.x + gesture.dx, minX, maxX),
            y: clamp(position.y + gesture.dy, minY, maxY),
          });
          pan.setValue({ x: 0, y: 0 });
        },
      }),
    [height, insets.bottom, insets.top, pan, position, width],
  );

  if (!ready || !signedIn || !onboarded || pathname === "/" || pathname === "/index" || pathname === "/ai-chat") {
    return null;
  }

  const panelWidth = Math.min(PANEL_WIDTH, width - 28);
  const panelLeft = position.x < width / 2
    ? clamp(position.x, 14, width - panelWidth - 14)
    : clamp(position.x + BUBBLE_WIDTH - panelWidth, 14, width - panelWidth - 14);
  const panelTop = position.y < 230
    ? clamp(position.y + BUBBLE_HEIGHT + 12, insets.top + 10, height - insets.bottom - 170)
    : clamp(position.y - 164, insets.top + 10, height - insets.bottom - 170);

  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.floatContainer,
          { left: position.x, top: position.y, transform: pan.getTranslateTransform() },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={expanded ? "Close AI chat greeting" : "Open AI chat greeting"}
          accessibilityHint="Drag to move around the screen"
          onPress={() => setExpanded((value) => !value)}
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={({ pressed }) => [styles.button, hovered && styles.buttonHover, focused && styles.focused, pressed && styles.pressed]}
        >
          <Icon name="fish" size={17} color={colors.onPrimary} />
          <Text style={styles.buttonText}>AI chat</Text>
        </Pressable>
      </Animated.View>

      {expanded ? (
        <Animated.View
          style={[
            styles.dropdown,
            {
              left: panelLeft,
              top: panelTop,
              width: panelWidth,
              opacity: dropProgress,
              transform: [
                { scale: dropProgress.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) },
                { translateY: dropProgress.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
              ],
            },
          ]}
        >
          <View style={styles.greetingCopy}>
            <Text style={styles.greeting}>AquaSense assistant</Text>
            <Text style={styles.greetingDetail}>What would you like to explore?</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setExpanded(false);
              router.push("/ai-chat");
            }}
            onHoverIn={() => setChatHovered(true)}
            onHoverOut={() => setChatHovered(false)}
            onFocus={() => setChatFocused(true)}
            onBlur={() => setChatFocused(false)}
            style={({ pressed }) => [styles.chatButton, chatHovered && styles.chatHover, chatFocused && styles.chatFocused, pressed && styles.chatPressed]}
          >
            <Text style={[styles.chatButtonText, chatHovered && styles.chatButtonTextHover]}>Open AI chat</Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  overlay: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 30 },
  floatContainer: { position: "absolute", zIndex: 32, elevation: 8 },
  button: {
    width: BUBBLE_WIDTH,
    height: BUBBLE_HEIGHT,
    borderRadius: 22,
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.blue,
    borderWidth: 1,
    borderColor: colors.forest,
    elevation: 3,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  buttonText: { color: colors.white, fontSize: 12, fontWeight: "500" },
  pressed: { opacity: 0.88, transform: [{ scale: 0.95 }] },
  buttonHover: { backgroundColor: colors.forest },
  focused: { borderWidth: 3, borderColor: colors.white },
  chatFocused: { borderWidth: 3, borderColor: colors.orange },
  dropdown: {
    position: "absolute",
    zIndex: 33,
    elevation: 12,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.forest,
    backgroundColor: colors.white,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },
  greetingCopy: { flex: 1 },
  greeting: { color: colors.orange, fontWeight: "900", fontSize: 16 },
  greetingDetail: { color: colors.muted, fontSize: 11, marginTop: 3 },
  chatButton: { minHeight: 44, backgroundColor: colors.greenLight, borderRadius: 12, borderWidth: 1, borderColor: colors.forest, paddingHorizontal: 13, paddingVertical: 11, marginTop: 13, alignItems: "center", justifyContent: "center" },
  chatHover: { backgroundColor: colors.forest },
  chatPressed: { opacity: 0.84 },
  chatButtonText: { color: colors.forest, fontWeight: "900", fontSize: 14 },
  chatButtonTextHover: { color: colors.white },
});
