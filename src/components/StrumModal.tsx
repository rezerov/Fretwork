"use client";

import { useEffect, useRef, useState } from "react";
import { X, Volume2, AudioLines, ArrowUp } from "lucide-react";
import type { Chord } from "@/lib/types";
import Fretboard from "@/components/Fretboard";
import { Button } from "@/components/ui/button";
import {
  strumChord,
  arpeggiateChord,
  playChordString,
  chordStringMidi,
} from "@/lib/guitar-audio";
import { NOTE_NAMES } from "@/lib/scales";
import { cn } from "@/lib/utils";

const STRING_LABELS = ["E", "A", "D", "G", "B", "e"];

export default function StrumModal({
  chord,
  onClose,
}: {
  chord: Chord | null;
  onClose: () => void;
}) {
  const [active, setActive] = useState(-1);
  const draggingRef = useRef(false);
  const lastIdxRef = useRef(-1);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!chord) return null;

  function hit(clientX: number) {
    const el = rowRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const idx = Math.floor(((clientX - rect.left) / rect.width) * 6);
    const clamped = Math.max(0, Math.min(5, idx));
    if (clamped !== lastIdxRef.current) {
      lastIdxRef.current = clamped;
      setActive(clamped);
      playChordString(chord!.frets, clamped);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-xl border bg-card p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="text-xl font-bold">{chord.name}</div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="size-5" />
          </Button>
        </div>

        <div className="flex justify-center rounded-lg border bg-background p-4">
          <Fretboard frets={chord.frets} baseFret={chord.baseFret} barres={chord.barres} scale={2} />
        </div>

        {/* interactive strum pads */}
        <p className="mt-5 mb-2 text-center text-xs text-muted-foreground">
          Drag across the strings to strum · click one to pluck it
        </p>
        <div
          ref={rowRef}
          className="flex touch-none gap-1.5 select-none"
          onPointerDown={(e) => {
            draggingRef.current = true;
            lastIdxRef.current = -1;
            hit(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) hit(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
            lastIdxRef.current = -1;
            setActive(-1);
          }}
          onPointerLeave={() => {
            draggingRef.current = false;
            lastIdxRef.current = -1;
            setActive(-1);
          }}
        >
          {chord.frets.map((f, i) => {
            const muted = f < 0;
            const midi = chordStringMidi(chord.frets, i);
            const note = midi != null ? NOTE_NAMES[midi % 12] : "";
            return (
              <div
                key={i}
                className={cn(
                  "flex h-36 flex-1 flex-col items-center justify-between rounded-lg border py-3 transition-colors",
                  muted
                    ? "border-dashed text-muted-foreground/50"
                    : active === i
                    ? "border-primary bg-primary/20"
                    : "hover:bg-accent"
                )}
              >
                <span className="text-sm font-semibold">{muted ? "×" : note}</span>
                <span className="text-[10px] text-muted-foreground">{STRING_LABELS[i]}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex justify-center gap-2">
          <Button variant="outline" size="sm" onClick={() => strumChord(chord.frets)}>
            <Volume2 className="size-4" /> Strum
          </Button>
          <Button variant="outline" size="sm" onClick={() => strumChord(chord.frets, { up: true })}>
            <ArrowUp className="size-4" /> Up
          </Button>
          <Button variant="outline" size="sm" onClick={() => arpeggiateChord(chord.frets)}>
            <AudioLines className="size-4" /> Arpeggio
          </Button>
        </div>
      </div>
    </div>
  );
}
