"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Save, Trash2, ArrowDown, ArrowUp } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { watchPatterns, addPattern, deletePattern } from "@/lib/db";
import type { StrumPattern, StrumSlot } from "@/lib/types";
import { click, primeAudio } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const CYCLE: Record<StrumSlot, StrumSlot> = { D: "U", U: "-", "-": "D" };
const COUNTS = ["1", "&", "2", "&", "3", "&", "4", "&"];

const PRESETS: { name: string; slots: StrumSlot[] }[] = [
  { name: "All down", slots: ["D", "-", "D", "-", "D", "-", "D", "-"] },
  { name: "D DU UDU", slots: ["D", "-", "D", "U", "-", "U", "D", "U"] },
  { name: "Folk", slots: ["D", "-", "D", "U", "D", "U", "D", "U"] },
  { name: "Pop", slots: ["D", "D", "U", "-", "U", "D", "U", "-"] },
];

export default function StrumTrainer() {
  const { user } = useAuth();
  const [slots, setSlots] = useState<StrumSlot[]>(PRESETS[1].slots);
  const [bpm, setBpm] = useState(80);
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState(-1);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState<StrumPattern[]>([]);

  const bpmRef = useRef(bpm);
  const slotsRef = useRef(slots);
  const startRef = useRef(0);
  const stepRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);
  useEffect(() => {
    slotsRef.current = slots;
  }, [slots]);

  useEffect(() => {
    if (!user) return;
    const unsub = watchPatterns(user.uid, setSaved);
    return () => unsub();
  }, [user]);

  function tick() {
    const step = stepRef.current % 8;
    const slot = slotsRef.current[step];
    if (slot !== "-") click(step === 0);
    setActive(step);
    stepRef.current += 1;
    const interval = 60000 / bpmRef.current / 2; // eighth notes
    const target = startRef.current + stepRef.current * interval;
    const delay = Math.max(0, target - performance.now());
    timerRef.current = setTimeout(tick, delay);
  }

  function startStop() {
    if (running) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setRunning(false);
      setActive(-1);
      return;
    }
    primeAudio();
    stepRef.current = 0;
    startRef.current = performance.now();
    setRunning(true);
    tick();
  }

  function cycle(i: number) {
    setSlots((s) => s.map((v, idx) => (idx === i ? CYCLE[v] : v)));
  }

  async function save() {
    if (!user || !name.trim()) return;
    await addPattern(user.uid, { name: name.trim(), slots, bpm });
    setName("");
  }

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  if (!user) return null;

  return (
    <Card className="gap-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Strumming trainer</h2>
        <span className="text-sm text-muted-foreground">{bpm} BPM</span>
      </div>

      {/* pattern grid */}
      <div className="grid grid-cols-8 gap-1.5">
        {slots.map((slot, i) => (
          <button
            key={i}
            onClick={() => cycle(i)}
            className={cn(
              "flex aspect-square flex-col items-center justify-center rounded-md border transition-colors",
              active === i ? "border-primary bg-primary/20" : "hover:bg-accent",
              slot === "-" && "text-muted-foreground"
            )}
            title="Click to change"
          >
            {slot === "D" && <ArrowDown className="size-5" />}
            {slot === "U" && <ArrowUp className="size-5" />}
            {slot === "-" && <span className="text-lg">·</span>}
          </button>
        ))}
        {COUNTS.map((c, i) => (
          <span key={i} className="text-center text-[10px] text-muted-foreground">
            {c}
          </span>
        ))}
      </div>

      <Slider min={40} max={200} step={1} value={[bpm]} onValueChange={([v]) => setBpm(v)} />

      <div className="flex items-center gap-2">
        <Button size="lg" onClick={startStop} className="flex-1">
          {running ? <><Pause className="size-5" /> Stop</> : <><Play className="size-5" /> Play</>}
        </Button>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Presets</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button key={p.name} variant="secondary" size="sm" onClick={() => setSlots([...p.slots])}>
              {p.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name this pattern…" />
        <Button variant="outline" disabled={!name.trim()} onClick={save}>
          <Save className="size-4" /> Save
        </Button>
      </div>

      {saved.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Saved patterns</p>
          <div className="flex flex-col gap-2">
            {saved.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                <button
                  className="flex items-center gap-3 text-left hover:text-primary"
                  onClick={() => {
                    setSlots([...p.slots]);
                    setBpm(p.bpm);
                  }}
                >
                  <span className="font-medium">{p.name}</span>
                  <span className="flex gap-0.5 text-muted-foreground">
                    {p.slots.map((s, i) => (
                      <span key={i}>{s === "D" ? "↓" : s === "U" ? "↑" : "·"}</span>
                    ))}
                  </span>
                  <span className="text-xs text-muted-foreground">{p.bpm}bpm</span>
                </button>
                <Button variant="ghost" size="icon" onClick={() => deletePattern(user.uid, p.id)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
