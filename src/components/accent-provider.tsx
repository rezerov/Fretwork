"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useTheme } from "next-themes";
import { ACCENTS, DEFAULT_ACCENT, type AccentKey } from "@/lib/accents";

interface AccentContextValue {
  accent: AccentKey;
  setAccent: (a: AccentKey) => void;
}

const AccentContext = createContext<AccentContextValue | undefined>(undefined);
const STORAGE_KEY = "fretwork-accent";

export function AccentProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme();
  const [accent, setAccentState] = useState<AccentKey>(DEFAULT_ACCENT);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as AccentKey | null;
    if (saved && ACCENTS[saved]) setAccentState(saved);
  }, []);

  useEffect(() => {
    const a = ACCENTS[accent] ?? ACCENTS[DEFAULT_ACCENT];
    const mode = resolvedTheme === "dark" ? a.dark : a.light;
    const root = document.documentElement;
    root.style.setProperty("--primary", mode.primary);
    root.style.setProperty("--primary-foreground", mode.fg);
    root.style.setProperty("--ring", mode.primary);
  }, [accent, resolvedTheme]);

  function setAccent(a: AccentKey) {
    setAccentState(a);
    localStorage.setItem(STORAGE_KEY, a);
  }

  return (
    <AccentContext.Provider value={{ accent, setAccent }}>
      {children}
    </AccentContext.Provider>
  );
}

export function useAccent() {
  const ctx = useContext(AccentContext);
  if (!ctx) throw new Error("useAccent must be used within AccentProvider");
  return ctx;
}
