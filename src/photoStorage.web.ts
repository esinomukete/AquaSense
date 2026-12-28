import * as ImageManipulator from "expo-image-manipulator";

const DATABASE_NAME = "aquasense-photos";
const STORE_NAME = "photos";
const PHOTO_PREFIX = "indexeddb://photos/";

function openPhotoDatabase() {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("Photo storage is unavailable in this browser."));
  }
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open photo storage."));
  });
}

function createPhotoKey() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export async function persistPhoto(uri: string) {
  const image = ImageManipulator.ImageManipulator.manipulate(uri, {
    maxWidth: 1280,
    maxHeight: 1280,
  });
  const rendered = await image.renderAsync();
  const result = await rendered.saveAsync({
    format: ImageManipulator.SaveFormat.JPEG,
    compress: 0.8,
    base64: true,
  });
  if (!result.base64) throw new Error("The selected photo could not be compressed.");

  const key = createPhotoKey();
  const database = await openPhotoDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(`data:image/jpeg;base64,${result.base64}`, key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Could not save photo."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Photo save was interrupted."));
  });
  database.close();
  return `${PHOTO_PREFIX}${key}`;
}

export async function resolvePhotoUri(uri: string) {
  if (!uri.startsWith(PHOTO_PREFIX)) return uri;
  const database = await openPhotoDatabase();
  const key = uri.slice(PHOTO_PREFIX.length);
  const dataUri = await new Promise<string>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(key);
    request.onsuccess = () => {
      if (typeof request.result === "string") resolve(request.result);
      else reject(new Error("The saved photo could not be found."));
    };
    request.onerror = () => reject(request.error ?? new Error("Could not load photo."));
  });
  database.close();
  return dataUri;
}

export async function removeStoredPhoto(uri: string) {
  if (!uri.startsWith(PHOTO_PREFIX)) return;
  const database = await openPhotoDatabase();
  const key = uri.slice(PHOTO_PREFIX.length);
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Could not remove photo."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Photo removal was interrupted."));
  });
  database.close();
}
