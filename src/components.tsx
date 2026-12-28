import React from "react";
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, TextInput, View, ViewStyle } from "react-native";
import { Text } from "./AppText";
import { fontFamily, useColors } from "./theme";
import type { ColorPalette } from "./theme";
import { useKeyboardInput } from "./KeyboardSafeScreen";

function useComponentTheme() {
  const colors = useColors();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  return { colors, styles };
}

export function Button({ title, onPress, secondary = false, disabled }: { title: string; onPress: () => void; secondary?: boolean; disabled?: boolean }) {
  const { colors, styles } = useComponentTheme();
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        hovered && !disabled && (secondary ? styles.secondaryHover : styles.buttonHover),
        focused && (secondary ? styles.secondaryFocused : styles.focused),
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text
        headingBackground="none"
        style={[
          styles.buttonText,
          secondary && { color: hovered ? colors.white : colors.forest },
          disabled && styles.disabledText,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({ label, value, onChangeText, placeholder, keyboardType, secureTextEntry }: { label: string; value: string; onChangeText: (text: string) => void; placeholder?: string; keyboardType?: "default" | "email-address" | "phone-pad" | "numeric"; secureTextEntry?: boolean }) {
  const { colors, styles } = useComponentTheme();
  const keyboardInput = useKeyboardInput();
  const [focused, setFocused] = React.useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...keyboardInput}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        selectionColor={colors.orange}
        style={[styles.input, focused && styles.inputFocused]}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
      />
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { styles } = useComponentTheme();
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Loading() {
  const { colors, styles } = useComponentTheme();
  return <View style={styles.loading}><ActivityIndicator size="large" color={colors.blue} /></View>;
}

export function Empty({ title, detail }: { title: string; detail: string }) {
  const { styles } = useComponentTheme();
  return <Card style={{ alignItems: "center", paddingVertical: 28 }}><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyDetail}>{detail}</Text></Card>;
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  button: { backgroundColor: colors.blue, borderRadius: 14, minHeight: 48, alignItems: "center", justifyContent: "center", paddingHorizontal: 18, borderWidth: 1, borderColor: colors.blue },
  buttonHover: { backgroundColor: colors.forest, borderColor: colors.forest },
  secondary: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.forest },
  secondaryHover: { backgroundColor: colors.forest },
  focused: { borderWidth: 3, borderColor: colors.white },
  secondaryFocused: { borderWidth: 3, borderColor: colors.orange },
  disabled: { backgroundColor: colors.blueLight, borderColor: colors.forest },
  disabledText: { color: colors.blue },
  pressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  buttonText: { color: colors.white, fontWeight: "900", fontSize: 16, textAlign: "center", width: "100%" },
  field: { marginBottom: 14 },
  label: { color: colors.text, fontWeight: "700", marginBottom: 7, fontSize: 14 },
  input: { minHeight: 50, borderRadius: 12, borderWidth: 1.5, borderColor: colors.forest, backgroundColor: colors.white, paddingHorizontal: 14, color: colors.text, fontFamily, fontSize: 15 },
  inputFocused: { borderWidth: 2, borderColor: colors.blue },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.forest,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 2,
  },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyTitle: { color: colors.text, fontWeight: "800", fontSize: 17 },
  emptyDetail: { color: colors.muted, textAlign: "center", marginTop: 6, lineHeight: 20 },
});
