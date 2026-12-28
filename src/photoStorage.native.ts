import { Directory, File, Paths } from "expo-file-system";
import * as ImageManipulator from "expo-image-manipulator";

const PHOTO_DIRECTORY = "photos";

export async function persistPhoto(uri: string) {
  const image = ImageManipulator.ImageManipulator.manipulate(uri, {
    maxWidth: 1280,
    maxHeight: 1280,
  });
  const rendered = await image.renderAsync();
  const result = await rendered.saveAsync({
    format: ImageManipulator.SaveFormat.JPEG,
    compress: 0.8,
  });

  const directory = new Directory(Paths.document, PHOTO_DIRECTORY);
  if (!directory.exists) directory.create({ idempotent: true, intermediates: true });

  const filename = `photo-${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
  const destination = new File(directory, filename);
  await new File(result.uri).copy(destination);
  return destination.uri;
}

export async function resolvePhotoUri(uri: string) {
  return uri;
}

export async function removeStoredPhoto(uri: string) {
  const directory = new Directory(Paths.document, PHOTO_DIRECTORY);
  if (!uri.startsWith(directory.uri)) return;
  const file = new File(uri);
  if (file.exists) file.delete();
}
