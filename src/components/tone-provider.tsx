"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { TONES, DEFAULT_TONE, type ToneKey } from "@/lib/tones";
import { setTone as applyTone } from "@/lib/guitar-audio";

interface ToneContextValue {
  tone: ToneKey;
  setTone: (t: ToneKey) => void;
}

const ToneContext = createContext<ToneContextValue | undefined>(undefined);
const STORAGE_KEY = "fretwork-tone";

export function ToneProvider({ children }: { children: ReactNode }) {
  const [tone, setToneState] = useState<ToneKey>(DEFAULT_TONE);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as ToneKey | null;
    const key = saved && TONES[saved] ? saved : DEFAULT_TONE;
    setToneState(key);
    applyTone(TONES[key].cutoff);
  }, []);

  function setTone(t: ToneKey) {
    setToneState(t);
    localStorage.setItem(STORAGE_KEY, t);
    applyTone(TONES[t].cutoff);
  }

  return (
    <ToneContext.Provider value={{ tone, setTone }}>
      {children}
    </ToneContext.Provider>
  );
}

export function useTone() {
  const ctx = useContext(ToneContext);
  if (!ctx) throw new Error("useTone must be used within ToneProvider");
  return ctx;
}
