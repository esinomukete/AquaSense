import React from "react";
import type { ColorValue, NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { Animated, StyleSheet, View } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, IconName } from "../../src/Icon";
import { useApp } from "../../src/AppContext";
import { TabBarScrollProvider } from "../../src/TabBarScrollContext";
import { colorTokens, fonts, useColors } from "../../src/theme";

function TabIcon({
  name,
  color,
  size,
  focused,
}: {
  name: IconName;
  color: ColorValue;
  size: number;
  focused: boolean;
}) {
  const [progress] = React.useState(() => new Animated.Value(0));

  React.useEffect(() => {
    if (!focused) {
      progress.setValue(0);
      return;
    }

    progress.setValue(0);
    const animation = Animated.spring(progress, {
      toValue: 1,
      bounciness: 14,
      speed: 18,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [focused, progress]);

  return (
    <View style={styles.iconWrap}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.activeBlob,
          {
            backgroundColor: colorTokens.orange,
            opacity: progress,
            transform: [
              { scaleX: progress.interpolate({ inputRange: [0, 1], outputRange: [0.68, 1] }) },
              { scaleY: progress.interpolate({ inputRange: [0, 1], outputRange: [1.25, 1] }) },
            ],
          },
        ]}
      />
      <Icon name={name} size={size + (name === "settings" ? 2 : 0)} color={typeof color === "string" ? color : colorTokens.white} />
    </View>
  );
}

export default function TabsLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { alerts } = useApp();
  const [tabBarVisible, setTabBarVisible] = React.useState(true);
  const unread = alerts.filter((alert) => !alert.read).length;
  const onScroll = React.useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset } = event.nativeEvent;
    const atTop = contentOffset.y <= 8;
    setTabBarVisible(atTop);
  }, []);
  const tabOptions = (title: string, icon: IconName) => ({
    title,
    tabBarLabel: title,
    tabBarIcon: ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => (
      <TabIcon name={icon} size={size} color={typeof color === "string" ? color : colors.onPrimary} focused={focused} />
    ),
  });

  return (
    <TabBarScrollProvider onScroll={onScroll}>
      <Tabs screenOptions={() => ({
        headerShown: false,
        tabBarActiveTintColor: colors.onPrimary,
        tabBarInactiveTintColor: colors.onPrimary,
        tabBarLabelPosition: "below-icon",
        tabBarStyle: {
          display: tabBarVisible ? "flex" : "none",
          position: "absolute",
          left: 14,
          right: 14,
          bottom: Math.max(insets.bottom, 10) + 10,
          height: 74,
          paddingHorizontal: 5,
          borderTopWidth: 0,
          borderRadius: 34,
          backgroundColor: colors.navy,
          elevation: 8,
          shadowColor: colors.blue,
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.16,
          shadowRadius: 12,
        },
        tabBarItemStyle: { flex: 1, minWidth: 0, minHeight: 62, marginHorizontal: 2, marginVertical: 6, borderRadius: 25, alignItems: "center", justifyContent: "center", paddingHorizontal: 2 },
        tabBarLabelStyle: { fontSize: 8, fontWeight: "500", fontFamily: fonts.medium, marginTop: 1 },
        tabBarBadgeStyle: { backgroundColor: colors.red, color: colors.onPrimary, fontSize: 9, minWidth: 14, height: 14, lineHeight: 14 },
        tabBarHideOnKeyboard: true,
      })}>
        <Tabs.Screen name="index" options={tabOptions("Home", "home")} />
        <Tabs.Screen name="ponds" options={tabOptions("Ponds", "ponds")} />
        <Tabs.Screen name="treatment" options={tabOptions("Treatment", "treatment")} />
        <Tabs.Screen name="insights" options={tabOptions("Stats", "insights")} />
        <Tabs.Screen name="settings" options={tabOptions("Settings", "settings")} />
        <Tabs.Screen name="alerts" options={{ href: null, tabBarBadge: unread || undefined }} />
      </Tabs>
    </TabBarScrollProvider>
  );
}

const styles = StyleSheet.create({
    iconWrap: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
    activeBlob: { position: "absolute", left: -10, top: -10, width: 64, height: 64, borderRadius: 32 },
});
