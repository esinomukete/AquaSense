import AsyncStorage from "@react-native-async-storage/async-storage";

export const storageKeys = {
  user: "aquasense.user",
  session: "aquasense.session",
  onboarded: "aquasense.onboarded",
  farm: "aquasense.farm",
  ponds: "aquasense.ponds",
  alerts: "aquasense.alerts",
  records: "aquasense.records",
  themeMode: "aquasense.themeMode",
};

export async function getValue<T>(key: string, fallback: T): Promise<T> {
  const value = await AsyncStorage.getItem(key);
  return value ? (JSON.parse(value) as T) : fallback;
}

export async function setValue<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}
