import React, { createContext, useContext } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

type TabBarScrollContextValue = {
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
};

const TabBarScrollContext = createContext<TabBarScrollContextValue | null>(null);

export function TabBarScrollProvider({
  onScroll,
  children,
}: TabBarScrollContextValue & { children: React.ReactNode }) {
  return (
    <TabBarScrollContext.Provider value={{ onScroll }}>
      {children}
    </TabBarScrollContext.Provider>
  );
}

export function useTabBarScrollHandler() {
  return useContext(TabBarScrollContext)?.onScroll;
}
