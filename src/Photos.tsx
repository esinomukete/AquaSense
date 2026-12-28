import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Image, Modal, Pressable, StyleSheet, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Button } from "./components";
import { Icon } from "./Icon";
import { Text } from "./AppText";
import { useColors } from "./theme";
import type { ColorPalette } from "./theme";
import { persistPhoto, resolvePhotoUri } from "./photoStorage";

export function usePhotoPicker(onPhotoSaved: (uri: string) => Promise<void> | void) {
  const [busy, setBusy] = useState(false);

  const selectPhoto = async (source: "camera" | "gallery") => {
    setBusy(true);
    try {
      if (source === "camera") {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert("Camera permission required", "Allow camera access to take a farm or pond photo.");
          return;
        }
      }

      const result = source === "camera"
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], allowsEditing: true, quality: 1 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, quality: 1 });
      if (result.canceled) return;

      const photoUri = await persistPhoto(result.assets[0].uri);
      await onPhotoSaved(photoUri);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Please try selecting the photo again.";
      Alert.alert("Unable to save photo", detail);
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    takePhoto: () => selectPhoto("camera"),
    chooseFromGallery: () => selectPhoto("gallery"),
  };
}

export function PhotoFrame({
  photoUri,
  placeholder = "Add photo",
  style,
}: {
  photoUri?: string;
  placeholder?: string;
  style?: import("react-native").StyleProp<import("react-native").ViewStyle>;
}) {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [loadedPhoto, setLoadedPhoto] = useState<{ photoUri: string; uri: string | null; loading: boolean; failed: boolean }>();
  const photo = photoUri && loadedPhoto?.photoUri === photoUri ? loadedPhoto : undefined;

  useEffect(() => {
    let active = true;
    if (photoUri) {
      resolvePhotoUri(photoUri).then((uri) => {
        if (active) setLoadedPhoto({ photoUri, uri, loading: true, failed: false });
      }).catch(() => {
        if (active) {
          setLoadedPhoto({ photoUri, uri: null, loading: false, failed: true });
        }
      });
    }
    return () => {
      active = false;
    };
  }, [photoUri]);

  return (
    <View style={[styles.frame, style]}>
      {photoUri && photo?.uri && !photo.failed ? (
        <Image
          source={{ uri: photo.uri }}
          resizeMode="cover"
          style={styles.image}
          onLoadEnd={() => setLoadedPhoto((current) => current?.photoUri === photoUri ? { ...current, loading: false } : current)}
          onError={() => {
            setLoadedPhoto((current) => current?.photoUri === photoUri ? { ...current, loading: false, failed: true } : current);
          }}
        />
      ) : (
        <View style={styles.placeholder}>
          {photoUri && !photo?.failed ? <ActivityIndicator color={colors.blue} /> : <Icon name="camera" size={27} color={colors.blue} />}
          <Text style={styles.placeholderText}>{photo?.failed ? "Photo unavailable" : photoUri ? "Loading photo" : placeholder}</Text>
        </View>
      )}
      {photo?.loading && photo.uri ? <View style={styles.loading}><ActivityIndicator color={colors.blue} /></View> : null}
    </View>
  );
}

export function PhotoActionsSheet({
  visible,
  busy = false,
  onClose,
  onTakePhoto,
  onChooseFromGallery,
  onRemove,
}: {
  visible: boolean;
  busy?: boolean;
  onClose: () => void;
  onTakePhoto: () => void;
  onChooseFromGallery: () => void;
  onRemove?: () => void;
}) {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close photo options" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>Update photo</Text>
          <Button title={busy ? "Preparing photo..." : "Take new photo"} onPress={onTakePhoto} disabled={busy} />
          <View style={styles.sheetGap} />
          <Button title="Choose from gallery" secondary onPress={onChooseFromGallery} disabled={busy} />
          {onRemove ? (
            <Pressable accessibilityRole="button" disabled={busy} onPress={onRemove} style={styles.removeAction}>
              <Text style={styles.removeText}>Remove photo</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" disabled={busy} onPress={onClose} style={styles.cancelAction}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ColorPalette) => StyleSheet.create({
  frame: { backgroundColor: colors.blueLight, borderRadius: 16, borderWidth: 1, borderColor: colors.forest, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  image: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  placeholder: { flex: 1, width: "100%", alignItems: "center", justifyContent: "center", gap: 7 },
  placeholderText: { color: colors.blue, fontSize: 12, fontWeight: "700" },
  loading: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center", backgroundColor: colors.blueLight },
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: colors.backdrop },
  sheet: { gap: 0, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: colors.white, borderTopWidth: 3, borderTopColor: colors.forest },
  sheetTitle: { color: colors.navy, fontSize: 20, fontWeight: "800", marginBottom: 16 },
  sheetGap: { height: 10 },
  removeAction: { alignItems: "center", justifyContent: "center", minHeight: 44, marginTop: 7 },
  removeText: { color: colors.orange, fontSize: 13, fontWeight: "700" },
  cancelAction: { alignItems: "center", justifyContent: "center", minHeight: 40, marginTop: 4 },
  cancelText: { color: colors.forest, fontSize: 12, fontWeight: "600" },
});
