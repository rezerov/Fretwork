"use client";

import { useMemo, useState } from "react";
import { Play, ChevronLeft, ChevronRight } from "lucide-react";
import { NOTE_NAMES, SCALES, scaleDegreeMap } from "@/lib/scales";
import { playSequence, OPEN_MIDI } from "@/lib/guitar-audio";
import ScaleFretboard from "@/components/ScaleFretboard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const MAX_FRET = 15;
const WINDOW = 4; // 5-fret span (start .. start+4)

const LABELS: { value: "degree" | "name" | "none"; text: string }[] = [
  { value: "degree", text: "Degrees" },
  { value: "name", text: "Note names" },
  { value: "none", text: "Dots only" },
];

export default function ScalesPage() {
  const [rootPc, setRootPc] = useState(0);
  const [scaleIdx, setScaleIdx] = useState(0);
  const [labelMode, setLabelMode] = useState<"degree" | "name" | "none">("degree");
  const [view, setView] = useState<"neck" | "position">("neck");
  const [posStart, setPosStart] = useState(0);

  const scale = SCALES[scaleIdx];
  const win = view === "position" ? { start: posStart, end: posStart + WINDOW } : null;

  const notesInScale = useMemo(
    () => scale.intervals.map((iv) => NOTE_NAMES[(rootPc + iv) % 12]),
    [rootPc, scale]
  );

  function playScale() {
    const degMap = scaleDegreeMap(rootPc, scale);
    const midis: number[] = [];
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= MAX_FRET; f++) {
        if (win && (f < win.start || f > win.end)) continue;
        const midi = OPEN_MIDI[s] + f;
        if (degMap.has(midi % 12)) midis.push(midi);
      }
    }
    const ascending = Array.from(new Set(midis)).sort((a, b) => a - b);
    playSequence(ascending, view === "position" ? 170 : 120);
  }

  const posLabel =
    posStart === 0 ? `Open–${WINDOW}` : `Frets ${posStart}–${posStart + WINDOW}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Scales</h1>

      <Card className="gap-5">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex flex-col gap-1.5 sm:w-32">
            <Label>Root</Label>
            <Select value={String(rootPc)} onValueChange={(v) => setRootPc(Number(v))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {NOTE_NAMES.map((n, i) => (
                  <SelectItem key={i} value={String(i)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <Label>Scale / mode</Label>
            <Select value={String(scaleIdx)} onValueChange={(v) => setScaleIdx(Number(v))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SCALES.map((s, i) => (
                  <SelectItem key={i} value={String(i)}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* view: whole neck vs single position */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-1">
            <button
              onClick={() => setView("neck")}
              className={cn(
                "rounded-md border px-3 py-1.5 text-sm transition-colors",
                view === "neck"
                  ? "border-primary bg-primary/15 text-primary"
                  : "text-muted-foreground hover:bg-accent"
              )}
            >
              Whole neck
            </button>
            <button
              onClick={() => setView("position")}
              className={cn(
                "rounded-md border px-3 py-1.5 text-sm transition-colors",
                view === "position"
                  ? "border-primary bg-primary/15 text-primary"
                  : "text-muted-foreground hover:bg-accent"
              )}
            >
              Single position
            </button>
          </div>

          {view === "position" && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPosStart((p) => Math.max(0, p - 1))}
                disabled={posStart <= 0}
                aria-label="Move down"
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="min-w-24 text-center text-sm text-muted-foreground">{posLabel}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPosStart((p) => Math.min(MAX_FRET - WINDOW, p + 1))}
                disabled={posStart >= MAX_FRET - WINDOW}
                aria-label="Move up"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1">
            {LABELS.map((l) => (
              <button
                key={l.value}
                onClick={() => setLabelMode(l.value)}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-sm transition-colors",
                  labelMode === l.value
                    ? "border-primary bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-accent"
                )}
              >
                {l.text}
              </button>
            ))}
          </div>
          <Button size="sm" onClick={playScale}>
            <Play className="size-4" /> Play {view === "position" ? "position" : "neck"}
          </Button>
        </div>
      </Card>

      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          {NOTE_NAMES[rootPc]} {scale.name} —{" "}
          <span className="text-foreground">{notesInScale.join(" · ")}</span>
        </p>
        <div className="overflow-x-auto rounded-xl border bg-card p-4">
          <ScaleFretboard rootPc={rootPc} scale={scale} maxFret={MAX_FRET} labelMode={labelMode} win={win} />
        </div>
        <p className="text-xs text-muted-foreground">
          Root notes are highlighted. Tap any note to hear it
          {view === "position" ? " · use ‹ › to slide the pattern up the neck." : "."}
        </p>
      </div>
    </div>
  );
}
