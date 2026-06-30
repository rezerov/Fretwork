"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Check } from "lucide-react";
import { useAccent } from "@/components/accent-provider";
import { ACCENTS, type AccentKey } from "@/lib/accents";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { accent, setAccent } = useAccent();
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
    </div>
  );
}
