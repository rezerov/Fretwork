"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Square, Volume2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { watchChords } from "@/lib/db";
import type { Chord } from "@/lib/types";
import Fretboard from "@/components/Fretboard";
import CircularTimer from "@/components/CircularTimer";
import { beep, primeAudio } from "@/lib/sound";
import { strumChord } from "@/lib/guitar-audio";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export default function ChallengePage() {
  const { user } = useAuth();
  const [chords, setChords] = useState<Chord[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [secondsPer, setSecondsPer] = useState(3);
  const [random, setRandom] = useState(true);
  const [sound, setSound] = useState(true);
  const [hear, setHear] = useState(false);

  const [running, setRunning] = useState(false);
  const [current, setCurrent] = useState<Chord | null>(null);
  const [nextChord, setNextChord] = useState<Chord | null>(null);
  const [remaining, setRemaining] = useState(0);

  const poolRef = useRef<Chord[]>([]);
  const lastIdxRef = useRef<number>(-1);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = watchChords(user.uid, (rows) => {
      setChords(rows);
      setSelected((prev) => (prev.size ? prev : new Set(rows.map((r) => r.id))));
    });
    return () => unsub();
  }, [user]);

  function pickNext(): Chord {
    const pool = poolRef.current;
    if (pool.length === 1) return pool[0];
    let idx: number;
    if (random) {
      do {
        idx = Math.floor(Math.random() * pool.length);
      } while (idx === lastIdxRef.current);
    } else {
      idx = (lastIdxRef.current + 1) % pool.length;
    }
    lastIdxRef.current = idx;
    return pool[idx];
  }

  function start() {
    const pool = chords.filter((c) => selected.has(c.id));
    if (pool.length < 1) return;
    primeAudio();
    poolRef.current = pool;
    lastIdxRef.current = -1;
    const first = pickNext();
    setCurrent(first);
    setNextChord(pickNext());
    setRemaining(secondsPer);
    setRunning(true);
    if (hear) strumChord(first.frets);
  }

  function stop() {
    setRunning(false);
    setCurrent(null);
    setNextChord(null);
    if (tickRef.current) clearInterval(tickRef.current);
  }

  useEffect(() => {
    if (!running) return;
    tickRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r > 1) return r - 1;
        if (sound) beep(880, 110);
        if (hear && nextChord) strumChord(nextChord.frets);
        setCurrent(nextChord);
        setNextChord(pickNext());
        return secondsPer;
      });
    }, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, nextChord, secondsPer, sound, hear]);

  if (!user) return null;

  const selectedCount = chords.filter((c) => selected.has(c.id)).length;

  if (running && current) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Challenge</h1>
          <Button variant="destructive" size="sm" onClick={stop}>
            <Square className="size-4" /> Stop
          </Button>
        </div>
        <Card className="items-center gap-6 py-10">
          <div className="text-4xl font-extrabold tracking-tight">{current.name}</div>
          <CircularTimer progress={remaining / secondsPer} size={220}>
            <Fretboard frets={current.frets} baseFret={current.baseFret} barres={current.barres} scale={1.7} />
          </CircularTimer>
          <Button variant="outline" size="sm" onClick={() => strumChord(current.frets)}>
            <Volume2 className="size-4" /> Strum
          </Button>
          {nextChord && (
            <div className="text-sm text-muted-foreground">
              next: <span className="font-medium text-foreground">{nextChord.name}</span>
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Challenge mode</h1>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/chords">
            <ArrowLeft className="size-4" /> Chords
          </Link>
        </Button>
      </div>

      {chords.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          Add some chords first, then come back to practice switching.
        </div>
      ) : (
        <>
          <Card className="gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Speed</span>
                <span className="text-muted-foreground">{secondsPer}s per chord</span>
              </div>
              <Slider
                min={1}
                max={10}
                step={1}
                value={[secondsPer]}
                onValueChange={([v]) => setSecondsPer(v)}
              />
            </div>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={random} onCheckedChange={setRandom} /> Random order
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={sound} onCheckedChange={setSound} /> Sound cue
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={hear} onCheckedChange={setHear} /> Hear chord
              </label>
            </div>
          </Card>

          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Chords to include ({selectedCount}/{chords.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {chords.map((c) => {
                const on = selected.has(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() =>
                      setSelected((prev) => {
                        const n = new Set(prev);
                        if (n.has(c.id)) n.delete(c.id);
                        else n.add(c.id);
                        return n;
                      })
                    }
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                      on
                        ? "border-primary bg-primary/15 text-primary font-medium"
                        : "text-muted-foreground hover:bg-accent"
                    )}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <Button size="lg" disabled={selectedCount < 1} onClick={start}>
            Start
          </Button>
        </>
      )}
    </div>
  );
}
