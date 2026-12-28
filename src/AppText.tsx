import React from "react";
import { Text as NativeText, TextProps, StyleSheet } from "react-native";
import { getColors, fonts, useThemeMode } from "./theme";

type AquaTextProps = TextProps & {
  headingBackground?: "beige" | "none";
};

export function Text({ style, headingBackground = "beige", ...props }: AquaTextProps) {
  const themeMode = useThemeMode();
  const colors = getColors(themeMode);
  const resolvedStyle = StyleSheet.flatten(style) || {};
  const fontSize = typeof resolvedStyle.fontSize === "number" ? resolvedStyle.fontSize : 16;
  const fontWeight = resolvedStyle.fontWeight;
  const isHeading = fontSize >= 16
    && (fontWeight === "600" || fontWeight === "700" || fontWeight === "800" || fontWeight === "900"
      || fontWeight === "bold" || fontWeight === "semibold");
  const scaledStyle = {
    ...resolvedStyle,
    ...(themeMode === "dark" && resolvedStyle.color === colors.navy ? { color: colors.text } : {}),
    ...(themeMode === "dark" && resolvedStyle.color === colors.white ? { color: colors.onPrimary } : {}),
    fontFamily: resolvedStyle.fontFamily || fonts.regular,
    fontWeight: resolvedStyle.fontWeight || ("400" as const),
    fontSize: typeof resolvedStyle.fontSize === "number"
      ? Math.round(resolvedStyle.fontSize * 1.05)
      : 16,
    ...(typeof resolvedStyle.lineHeight === "number"
      ? { lineHeight: Math.round(resolvedStyle.lineHeight * 1.05) }
      : {}),
    ...(isHeading && headingBackground !== "none" && resolvedStyle.color !== colors.white
      ? { color: colors.orange }
      : {}),
  };
  return <NativeText {...props} style={[styles.text, { color: colors.text }, scaledStyle]} />;
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: 16, fontWeight: "400" },
});
