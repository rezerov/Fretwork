"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Check, Volume2 } from "lucide-react";
import { useAccent } from "@/components/accent-provider";
import { useTone } from "@/components/tone-provider";
import { ACCENTS, type AccentKey } from "@/lib/accents";
import { TONES, type ToneKey } from "@/lib/tones";
import { strumChord } from "@/lib/guitar-audio";
import type { FretArray } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const SAMPLE_CHORD: FretArray = [-1, 3, 2, 0, 1, 0]; // open C

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { accent, setAccent } = useAccent();
  const { tone, setTone } = useTone();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Settings</h1>

      <Card className="gap-4">
        <div>
          <h2 className="font-semibold">Appearance</h2>
          <p className="text-sm text-muted-foreground">Choose light, dark, or follow your system.</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map(({ value, label, icon: Icon }) => {
            const selected = mounted && theme === value;
            return (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-4 text-sm transition-colors",
                  selected
                    ? "border-primary bg-primary/10 text-foreground"
                    : "text-muted-foreground hover:bg-accent"
                )}
              >
                <Icon className="size-5" />
                {label}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="gap-4">
        <div>
          <h2 className="font-semibold">Accent color</h2>
          <p className="text-sm text-muted-foreground">Used for highlights, buttons, and timers.</p>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {(Object.keys(ACCENTS) as AccentKey[]).map((key) => {
            const a = ACCENTS[key];
            const selected = accent === key;
            return (
              <button
                key={key}
                onClick={() => setAccent(key)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-lg border p-3 text-xs transition-colors",
                  selected ? "border-primary" : "hover:bg-accent"
                )}
                title={a.label}
              >
                <span
                  className="grid size-9 place-items-center rounded-full"
                  style={{ background: a.swatch }}
                >
                  {selected && <Check className="size-4 text-white" />}
                </span>
                {a.label}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold">Guitar tone</h2>
            <p className="text-sm text-muted-foreground">
              How bright or warm the chords sound when played.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => strumChord(SAMPLE_CHORD)}>
            <Volume2 className="size-4" /> Test
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(TONES) as ToneKey[]).map((key) => {
            const t = TONES[key];
            const selected = tone === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setTone(key);
                  strumChord(SAMPLE_CHORD);
                }}
                className={cn(
                  "flex flex-col items-start gap-0.5 rounded-lg border p-3 text-left transition-colors",
                  selected
                    ? "border-primary bg-primary/10"
                    : "text-muted-foreground hover:bg-accent"
                )}
              >
                <span className="text-sm font-medium text-foreground">{t.label}</span>
                <span className="text-xs">{t.desc}</span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
