"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Hand } from "lucide-react";
import { click, primeAudio } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const BAR_OPTIONS = [2, 3, 4, 6];

export default function Metronome() {
  const [bpm, setBpm] = useState(90);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [running, setRunning] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(-1);

  const bpmRef = useRef(bpm);
  const barRef = useRef(beatsPerBar);
  const startRef = useRef(0);
  const beatRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tapsRef = useRef<number[]>([]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);
  useEffect(() => {
    barRef.current = beatsPerBar;
  }, [beatsPerBar]);

  function tick() {
    const beat = beatRef.current % barRef.current;
    click(beat === 0);
    setCurrentBeat(beat);
    beatRef.current += 1;
    const interval = 60000 / bpmRef.current;
    const target = startRef.current + beatRef.current * interval;
    const delay = Math.max(0, target - performance.now());
    timerRef.current = setTimeout(tick, delay);
  }

  function startStop() {
    if (running) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setRunning(false);
      setCurrentBeat(-1);
      return;
    }
    primeAudio();
    beatRef.current = 0;
    startRef.current = performance.now();
    setRunning(true);
    tick();
  }

  function tap() {
    const now = performance.now();
    const taps = tapsRef.current.filter((t) => now - t < 2000);
    taps.push(now);
    tapsRef.current = taps;
    if (taps.length >= 2) {
      const diffs = taps.slice(1).map((t, i) => t - taps[i]);
      const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      const newBpm = Math.round(60000 / avg);
      setBpm(Math.min(240, Math.max(40, newBpm)));
    }
  }

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return (
    <Card className="gap-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Metronome</h2>
        <div className="flex gap-1">
          {BAR_OPTIONS.map((b) => (
            <button
              key={b}
              onClick={() => setBeatsPerBar(b)}
              className={cn(
                "size-8 rounded-md border text-sm transition-colors",
                beatsPerBar === b ? "border-primary bg-primary/15 text-primary" : "text-muted-foreground hover:bg-accent"
              )}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2">
        {Array.from({ length: beatsPerBar }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "size-3.5 rounded-full transition-all",
              currentBeat === i
                ? i === 0
                  ? "scale-125 bg-primary"
                  : "scale-110 bg-foreground"
                : "bg-secondary"
            )}
          />
        ))}
      </div>

      <div className="text-center">
        <div className="text-5xl font-extrabold tabular-nums">{bpm}</div>
        <div className="text-xs uppercase tracking-wide text-muted-foreground">BPM</div>
      </div>

      <Slider min={40} max={240} step={1} value={[bpm]} onValueChange={([v]) => setBpm(v)} />

      <div className="flex items-center justify-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setBpm((b) => Math.max(40, b - 1))}>
          −
        </Button>
        <Button size="lg" onClick={startStop} className="w-32">
          {running ? <><Pause className="size-5" /> Stop</> : <><Play className="size-5" /> Start</>}
        </Button>
        <Button variant="outline" size="sm" onClick={() => setBpm((b) => Math.min(240, b + 1))}>
          +
        </Button>
        <Button variant="secondary" size="lg" onClick={tap}>
          <Hand className="size-4" /> Tap
        </Button>
      </div>
    </Card>
  );
}
