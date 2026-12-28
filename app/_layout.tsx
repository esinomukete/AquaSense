import React from "react";
import { View } from "react-native";
import { Stack, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { AppProvider } from "../src/AppContext";
import AiBubble from "../src/AiBubble";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useThemeMode } from "../src/theme";

function AppNavigator() {
  const themeMode = useThemeMode();
  const pathname = usePathname();
  const statusBarStyle = pathname === "/" || pathname === "/index" || pathname === "/ai-chat"
    ? "light"
    : themeMode === "dark" ? "light" : "dark";
  return (
    <KeyboardProvider>
      <View style={{ flex: 1 }}>
        <StatusBar style={statusBarStyle} />
        <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="welcome" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="farm" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="pond/[id]" />
          <Stack.Screen name="ai-chat" />
          <Stack.Screen name="sensors" />
          <Stack.Screen name="profile" />
        </Stack>
        <AiBubble />
      </View>
    </KeyboardProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular: require("@expo-google-fonts/poppins/400Regular/Poppins_400Regular.ttf"),
    Poppins_500Medium: require("@expo-google-fonts/poppins/500Medium/Poppins_500Medium.ttf"),
    Poppins_600SemiBold: require("@expo-google-fonts/poppins/600SemiBold/Poppins_600SemiBold.ttf"),
    Poppins_700Bold: require("@expo-google-fonts/poppins/700Bold/Poppins_700Bold.ttf"),
    Poppins_800ExtraBold: require("@expo-google-fonts/poppins/800ExtraBold/Poppins_800ExtraBold.ttf"),
    Lato_400Regular: require("@expo-google-fonts/lato/400Regular/Lato_400Regular.ttf"),
  });

  if (fontError) throw fontError;
  if (!fontsLoaded) return null;

  return (
    <AppProvider>
      <AppNavigator />
    </AppProvider>
  );
}
