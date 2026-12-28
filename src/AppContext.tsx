import React, { createContext, useContext, useEffect, useState } from "react";
import { AlertItem, Farm, FarmRecord, Pond, UserProfile } from "./types";
import { getValue, setValue, storageKeys } from "./storage";
import { ThemeMode, ThemeModeProvider } from "./theme";

type AppState = {
  ready: boolean;
  signedIn: boolean;
  onboarded: boolean;
  user: UserProfile | null;
  farm: Farm | null;
  ponds: Pond[];
  alerts: AlertItem[];
  records: FarmRecord[];
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  signIn: (profile: UserProfile) => Promise<void>;
  signOut: () => Promise<void>;
  saveFarm: (farm: Farm) => Promise<void>;
  savePond: (pond: Pond) => Promise<void>;
  deletePond: (id: string) => Promise<void>;
  addRecord: (record: Omit<FarmRecord, "id" | "createdAt">) => Promise<void>;
  addAlert: (alert: Omit<AlertItem, "id" | "read" | "createdAt">) => Promise<void>;
  markAlertRead: (id: string) => Promise<void>;
};

const Context = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [farm, setFarm] = useState<Farm | null>(null);
  const [ponds, setPonds] = useState<Pond[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [themeMode, setThemeModeState] = useState<ThemeMode>("light");

  useEffect(() => {
    (async () => {
      const [savedUser, session, savedOnboarded, savedFarm, savedPonds, savedAlerts, savedRecords, savedThemeMode] =
        await Promise.all([
          getValue<UserProfile | null>(storageKeys.user, null),
          getValue<boolean>(storageKeys.session, false),
          getValue<boolean>(storageKeys.onboarded, false),
          getValue<Farm | null>(storageKeys.farm, null),
          getValue<Pond[]>(storageKeys.ponds, []),
          getValue<AlertItem[]>(storageKeys.alerts, []),
          getValue<FarmRecord[]>(storageKeys.records, []),
          getValue<ThemeMode>(storageKeys.themeMode, "light"),
        ]);
      setUser(savedUser);
      setSignedIn(session);
      setOnboarded(savedOnboarded);
      setFarm(savedFarm);
      setPonds(savedPonds);
      setAlerts(savedAlerts);
      setRecords(savedRecords);
      setThemeModeState(savedThemeMode === "dark" ? "dark" : "light");
      setReady(true);
    })();
  }, []);

  const signIn = async (profile: UserProfile) => {
    await setValue(storageKeys.user, profile);
    await setValue(storageKeys.session, true);
    setUser(profile);
    setSignedIn(true);
  };
  const signOut = async () => {
    await setValue(storageKeys.session, false);
    setSignedIn(false);
  };
  const setThemeMode = async (mode: ThemeMode) => {
    await setValue(storageKeys.themeMode, mode);
    setThemeModeState(mode);
  };
  const saveFarm = async (next: Farm) => {
    await setValue(storageKeys.farm, next);
    await setValue(storageKeys.onboarded, true);
    setFarm(next);
    setOnboarded(true);
  };
  const savePond = async (pond: Pond) => {
    const next = ponds.some((item) => item.id === pond.id)
      ? ponds.map((item) => (item.id === pond.id ? pond : item))
      : [...ponds, pond];
    await setValue(storageKeys.ponds, next);
    setPonds(next);
  };
  const deletePond = async (id: string) => {
    const next = ponds.filter((item) => item.id !== id);
    await setValue(storageKeys.ponds, next);
    setPonds(next);
  };
  const addRecord = async (record: Omit<FarmRecord, "id" | "createdAt">) => {
    const next = [{ ...record, id: Date.now().toString(), createdAt: new Date().toISOString() }, ...records];
    await setValue(storageKeys.records, next);
    setRecords(next);
  };
  const addAlert = async (alert: Omit<AlertItem, "id" | "read" | "createdAt">) => {
    const next = [{ ...alert, id: Date.now().toString(), read: false, createdAt: new Date().toISOString() }, ...alerts];
    await setValue(storageKeys.alerts, next);
    setAlerts(next);
  };
  const markAlertRead = async (id: string) => {
    const next = alerts.map((item) => (item.id === id ? { ...item, read: true } : item));
    await setValue(storageKeys.alerts, next);
    setAlerts(next);
  };

  return (
    <ThemeModeProvider value={themeMode}>
      <Context.Provider value={{ ready, signedIn, onboarded, user, farm, ponds, alerts, records, themeMode, setThemeMode, signIn, signOut, saveFarm, savePond, deletePond, addRecord, addAlert, markAlertRead }}>
        {children}
      </Context.Provider>
    </ThemeModeProvider>
  );
}

export function useApp() {
  const value = useContext(Context);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}
