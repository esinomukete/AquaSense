import { createContext, useContext } from "react";

export const fonts = {
  regular: "Poppins_400Regular",
  medium: "Poppins_500Medium",
  semibold: "Poppins_600SemiBold",
  bold: "Poppins_700Bold",
  extraBold: "Poppins_800ExtraBold",
  label: "Lato_400Regular",
};

export const fontFamily = fonts.regular;

export type ThemeMode = "light" | "dark";

export const colorTokens = {
  forest: "#1F4D36",
  orange: "#B45309",
  blue: "#102A56",
  white: "#FFFFFF",
  red: "#B42318",
} as const;

const withAlpha = (color: string, opacity: number) => {
  const red = parseInt(color.slice(1, 3), 16);
  const green = parseInt(color.slice(3, 5), 16);
  const blue = parseInt(color.slice(5, 7), 16);
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
};

const lightColors = {
  navy: colorTokens.blue,
  blue: colorTokens.blue,
  blueLight: withAlpha(colorTokens.blue, 0.07),
  purple: colorTokens.forest,
  green: colorTokens.forest,
  greenLight: withAlpha(colorTokens.forest, 0.08),
  background: colorTokens.white,
  white: colorTokens.white,
  onPrimary: colorTokens.white,
  beige: withAlpha(colorTokens.orange, 0.1),
  amberLight: withAlpha(colorTokens.orange, 0.1),
  text: colorTokens.blue,
  muted: withAlpha(colorTokens.blue, 0.72),
  border: withAlpha(colorTokens.forest, 0.28),
  red: colorTokens.red,
  amber: colorTokens.orange,
  orange: colorTokens.orange,
  forest: colorTokens.forest,
  photoShade: withAlpha(colorTokens.blue, 0.82),
  backdrop: withAlpha(colorTokens.blue, 0.58),
};

export type ColorPalette = { [Key in keyof typeof lightColors]: string };

const darkColors: ColorPalette = {
  navy: "#E7EEF6",
  blue: "#55B2FF",
  blueLight: "#203A52",
  purple: "#8CA6D1",
  green: "#48C774",
  greenLight: "#173928",
  background: "#10151B",
  white: "#1B222B",
  onPrimary: colorTokens.white,
  beige: "#403A2C",
  amberLight: "#3A2D1D",
  text: "#E7EEF6",
  muted: "#AAB6C4",
  border: "#FFFFFF",
  red: "#FF6776",
  amber: "#FF9A42",
  orange: "#FF9A42",
  forest: "#48C774",
  photoShade: withAlpha(colorTokens.blue, 0.82),
  backdrop: withAlpha(colorTokens.blue, 0.78),
};

export const colors = lightColors;
export const getColors = (mode: ThemeMode): ColorPalette => mode === "dark" ? darkColors : lightColors;

const ThemeModeContext = createContext<ThemeMode>("light");

export const ThemeModeProvider = ThemeModeContext.Provider;
export const useThemeMode = () => useContext(ThemeModeContext);
export const useColors = () => getColors(useThemeMode());
