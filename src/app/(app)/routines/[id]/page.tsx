"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Play, Pause, RotateCcw, SkipForward } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { watchRoutines } from "@/lib/db";
import type { Routine } from "@/lib/types";
import { beep, primeAudio } from "@/lib/sound";
import CircularTimer from "@/components/CircularTimer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function mmss(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function RoutinePlayerPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [loaded, setLoaded] = useState(false);

  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);

  const endRef = useRef<number>(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const indexRef = useRef(0);
  const routineRef = useRef<Routine | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = watchRoutines(user.uid, (rows) => {
      const r = rows.find((x) => x.id === params.id) ?? null;
      setRoutine(r);
      routineRef.current = r;
      setLoaded(true);
      setRemaining((prev) => (prev === 0 && !running && !done && r ? r.sections[0]?.seconds ?? 0 : prev));
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, params.id]);

  function clearTick() {
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }

  function startTick() {
    clearTick();
    tickRef.current = setInterval(() => {
      const left = Math.round((endRef.current - Date.now()) / 1000);
      if (left > 0) {
        setRemaining(left);
        if (left <= 3) beep(660, 70, 0.18);
      } else {
        const r = routineRef.current;
        const nextIdx = indexRef.current + 1;
        if (r && nextIdx < r.sections.length) {
          beep(990, 160, 0.3);
          indexRef.current = nextIdx;
          setIndex(nextIdx);
          const secs = r.sections[nextIdx].seconds;
          setRemaining(secs);
          endRef.current = Date.now() + secs * 1000;
        } else {
          finish();
        }
      }
    }, 250);
  }

  function finish() {
    clearTick();
    setRunning(false);
    setDone(true);
    setRemaining(0);
    beep(1320, 400, 0.3);
  }

  function goToSection(i: number, autostart: boolean) {
    const r = routineRef.current;
    if (!r) return;
    if (i >= r.sections.length) return finish();
    indexRef.current = i;
    setIndex(i);
    setDone(false);
    const secs = r.sections[i].seconds;
    setRemaining(secs);
    if (autostart) {
      endRef.current = Date.now() + secs * 1000;
      startTick();
      setRunning(true);
      setStarted(true);
    } else {
      setRunning(false);
      clearTick();
    }
  }

  function start() {
    primeAudio();
    setStarted(true);
    if (done) return goToSection(0, true);
    endRef.current = Date.now() + remaining * 1000;
    startTick();
    setRunning(true);
  }

  function pause() {
    clearTick();
    setRunning(false);
  }

  function reset() {
    clearTick();
    setRunning(false);
    setDone(false);
    setStarted(false);
    indexRef.current = 0;
    setIndex(0);
    setRemaining(routineRef.current?.sections[0]?.seconds ?? 0);
  }

  useEffect(() => () => clearTick(), []);

  if (!user) return null;

  if (loaded && !routine) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          Routine not found.
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/routines">
            <ArrowLeft className="size-4" /> Back
          </Link>
        </Button>
      </div>
    );
  }
  if (!routine) return null;

  const section = routine.sections[index];
  const next = routine.sections[index + 1];
  const sectionTotal = section?.seconds ?? 1;
  const overallTotal = routine.sections.reduce((s, x) => s + x.seconds, 0);
  const elapsedBefore = routine.sections.slice(0, index).reduce((s, x) => s + x.seconds, 0);
  const overallElapsed = done ? overallTotal : elapsedBefore + (sectionTotal - remaining);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">{routine.name}</h1>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/routines">
            <ArrowLeft className="size-4" /> Back
          </Link>
        </Button>
      </div>

      <Card className="items-center gap-6 py-8">
        {done ? (
          <CircularTimer progress={1} size={260} barClassName="text-[color:var(--success)]">
            <div className="text-2xl font-extrabold" style={{ color: "var(--success)" }}>
              Done 🎸
            </div>
            <div className="mt-1 text-sm text-muted-foreground">{mmss(overallTotal)} practiced</div>
          </CircularTimer>
        ) : (
          <CircularTimer progress={remaining / sectionTotal} size={260}>
            <div className="text-xs text-muted-foreground">
              {index + 1} / {routine.sections.length}
            </div>
            <div className="my-1 max-w-[180px] text-lg font-semibold leading-tight">
              {section?.label}
            </div>
            <div className="text-5xl font-extrabold tabular-nums">{mmss(remaining)}</div>
          </CircularTimer>
        )}

        {!done && (
          <div className="text-sm text-muted-foreground">
            {next ? (
              <>next: <span className="font-medium text-foreground">{next.label}</span></>
            ) : (
              "last section"
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          {!running ? (
            <Button size="lg" onClick={start}>
              <Play className="size-5" /> {done ? "Restart" : started ? "Resume" : "Start"}
            </Button>
          ) : (
            <Button size="lg" variant="secondary" onClick={pause}>
              <Pause className="size-5" /> Pause
            </Button>
          )}
          <Button size="icon" variant="outline" onClick={reset} aria-label="Reset">
            <RotateCcw className="size-4" />
          </Button>
          {!done && (
            <Button
              size="icon"
              variant="outline"
              onClick={() => goToSection(index + 1, running)}
              disabled={index + 1 >= routine.sections.length}
              aria-label="Skip"
            >
              <SkipForward className="size-4" />
            </Button>
          )}
        </div>
      </Card>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Overall</span>
          <span>{mmss(overallElapsed)} / {mmss(overallTotal)}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${(overallElapsed / overallTotal) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {routine.sections.map((s, i) => (
          <button
            key={i}
            onClick={() => goToSection(i, false)}
            className={cn(
              "flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
              i === index && !done
                ? "border-primary bg-primary/10"
                : "text-muted-foreground hover:bg-accent"
            )}
          >
            <span>
              {i + 1}. {s.label}
            </span>
            <span className="tabular-nums">{mmss(s.seconds)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
