import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Text } from "../src/AppText";
import { fontFamily, useColors } from "../src/theme";
import type { ColorPalette } from "../src/theme";
import { KeyboardSafeScreen, useKeyboardInput } from "../src/KeyboardSafeScreen";

const suggestions = [
  "How should I prepare for a water test?",
  "What pond records can I keep?",
  "How do I track feeding?",
];

export default function AiChat() {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [message, setMessage] = useState("");

  const sendMessage = () => {
    if (!message.trim()) return;
    Alert.alert(
      "AI chat preview",
      "The AI service is not connected yet. Your message has not been sent.",
    );
  };

  return (
    <KeyboardSafeScreen style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>AquaSense AI</Text>
          <Text style={styles.status}>Preview · not connected</Text>
        </View>
      </View>

      <View style={styles.messages}>
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Your aquaculture assistant</Text>
          <Text style={styles.noticeText}>
            This chat screen is a preview. AI responses are not available yet, and messages are not sent or stored.
          </Text>
        </View>
        <View style={styles.assistantRow}>
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>When connected, I’ll help you explore your farm records and aquaculture questions.</Text>
          </View>
        </View>
        <Text style={styles.promptHeading}>Try a topic</Text>
        {suggestions.map((prompt) => (
          <Pressable key={prompt} onPress={() => setMessage(prompt)} style={styles.suggestion}>
            <Text style={styles.suggestionText}>{prompt}</Text>
          </Pressable>
        ))}
      </View>

      <ChatComposer message={message} setMessage={setMessage} sendMessage={sendMessage} />
    </KeyboardSafeScreen>
  );
}

function ChatComposer({
  message,
  setMessage,
  sendMessage,
}: {
  message: string;
  setMessage: (value: string) => void;
  sendMessage: () => void;
}) {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const keyboardInput = useKeyboardInput("done");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.composerWrap}>
      <View style={styles.composer}>
        <TextInput
          {...keyboardInput}
          accessibilityLabel="Message for the AI chat preview"
          value={message}
          onChangeText={setMessage}
          placeholder="Write a question..."
          placeholderTextColor={colors.muted}
          multiline
          textAlignVertical="top"
          selectionColor={colors.blue}
          onSubmitEditing={sendMessage}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          disabled={!message.trim()}
          onPress={sendMessage}
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.sendButton,
            hovered && !!message.trim() && styles.sendHover,
            focused && styles.sendFocused,
            !message.trim() && styles.sendDisabled,
          ]}
        >
          <Text style={[styles.sendText, !message.trim() && styles.sendDisabledText]}>Send</Text>
        </Pressable>
      </View>
      <Text style={styles.disclaimer}>Preview only — messages are not sent.</Text>
    </View>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 46,
    paddingBottom: 16,
    backgroundColor: colors.blue,
    borderBottomWidth: 3,
    borderBottomColor: colors.forest,
  },
  backButton: { minWidth: 48, minHeight: 48, alignItems: "flex-start", justifyContent: "center", paddingHorizontal: 8, borderRadius: 12, backgroundColor: colors.forest },
  backText: { color: colors.white, fontSize: 13, fontWeight: "900", textAlign: "center" },
  headerCopy: { flex: 1, marginLeft: 8 },
  title: { color: colors.white, fontSize: 19, fontWeight: "900" },
  status: { color: colors.white, fontSize: 12, fontWeight: "700", marginTop: 3 },
  messages: { padding: 18, paddingBottom: 24, flexGrow: 1 },
  notice: { backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 15, marginBottom: 22 },
  noticeTitle: { color: colors.navy, fontSize: 14, fontWeight: "900", marginBottom: 5 },
  noticeText: { color: colors.text, lineHeight: 20, fontSize: 13 },
  assistantRow: { marginBottom: 26 },
  bubble: { maxWidth: "100%", backgroundColor: colors.white, borderRadius: 12, padding: 13, borderWidth: 1, borderColor: colors.border },
  bubbleText: { color: colors.text, fontSize: 14, lineHeight: 21 },
  promptHeading: { color: colors.navy, fontSize: 15, fontWeight: "900", marginBottom: 10 },
  suggestion: { minHeight: 48, justifyContent: "center", backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.forest, paddingHorizontal: 14, paddingVertical: 13, marginBottom: 8 },
  suggestionText: { color: colors.text, fontSize: 13, fontWeight: "600", flex: 1 },
  composerWrap: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
  composer: { flexDirection: "row", alignItems: "flex-end", borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingLeft: 15, paddingRight: 6, paddingVertical: 6, backgroundColor: colors.white },
  input: { flex: 1, maxHeight: 112, minHeight: 44, paddingTop: 10, paddingBottom: 8, color: colors.text, fontSize: 14, fontFamily },
  sendButton: { minWidth: 54, minHeight: 44, borderRadius: 14, backgroundColor: colors.blue, borderWidth: 1, borderColor: colors.blue, alignItems: "center", justifyContent: "center", paddingHorizontal: 10, marginLeft: 8 },
  sendHover: { backgroundColor: colors.forest, borderColor: colors.forest },
  sendFocused: { borderWidth: 3, borderColor: colors.white },
  sendDisabled: { backgroundColor: colors.blueLight, borderColor: colors.forest },
  sendDisabledText: { color: colors.blue },
  sendText: { color: colors.white, fontSize: 12, fontWeight: "900" },
  disclaimer: { color: colors.muted, textAlign: "center", fontSize: 11, marginTop: 8 },
});
