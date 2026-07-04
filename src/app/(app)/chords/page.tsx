"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Zap, Trash2, Volume2, AudioLines } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { watchChords, addChord, deleteChord } from "@/lib/db";
import { PRESET_CHORDS } from "@/lib/presets";
import type { Chord } from "@/lib/types";
import Fretboard from "@/components/Fretboard";
import ChordEditor from "@/components/ChordEditor";
import StrumModal from "@/components/StrumModal";
import { strumChord, arpeggiateChord } from "@/lib/guitar-audio";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ChordsPage() {
  const { user } = useAuth();
  const [chords, setChords] = useState<Chord[]>([]);
  const [adding, setAdding] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [openChord, setOpenChord] = useState<Chord | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = watchChords(user.uid, (rows) => {
      setChords(rows);
      setLoaded(true);
    });
    return () => unsub();
  }, [user]);

  if (!user) return null;

  const existingNames = new Set(chords.map((c) => c.name.toLowerCase()));
  const presetsLeft = PRESET_CHORDS.filter(
    (p) => !existingNames.has(p.name.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Chords</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/chords/challenge">
              <Zap className="size-4" /> Challenge
            </Link>
          </Button>
          <Button size="sm" onClick={() => setAdding((v) => !v)}>
            <Plus className="size-4" /> {adding ? "Close" : "Add chord"}
          </Button>
        </div>
      </div>

      {adding && (
        <ChordEditor
          onCancel={() => setAdding(false)}
          onSave={async (data) => {
            await addChord(user.uid, data);
            setAdding(false);
          }}
        />
      )}

      {loaded && chords.length === 0 && !adding && (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          No chords yet. Add your own, or quick-add common ones below.
        </div>
      )}

      {chords.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {chords.map((c) => (
            <Card
              key={c.id}
              className="group items-center gap-3 p-4 text-center transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
            >
              <div className="font-semibold">{c.name}</div>
              <button
                onClick={() => setOpenChord(c)}
                title="Open"
                className="rounded-md transition-transform hover:opacity-90 active:scale-95"
              >
                <Fretboard frets={c.frets} baseFret={c.baseFret} barres={c.barres} scale={1.2} />
              </button>
              {c.notes && (
                <p className="text-xs text-muted-foreground">{c.notes}</p>
              )}
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" onClick={() => strumChord(c.frets)} title="Strum">
                  <Volume2 className="size-3.5" /> Strum
                </Button>
                <Button variant="ghost" size="icon" onClick={() => arpeggiateChord(c.frets)} title="Arpeggiate" aria-label="Arpeggiate">
                  <AudioLines className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={() => deleteChord(user.uid, c.id)}
                  title="Delete"
                  aria-label="Delete"
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {presetsLeft.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Quick add common chords
          </p>
          <div className="flex flex-wrap gap-2">
            {presetsLeft.map((p) => (
              <Button
                key={p.name}
                variant="secondary"
                size="sm"
                onClick={() =>
                  addChord(user.uid, {
                    name: p.name,
                    frets: p.frets,
                    baseFret: p.baseFret,
                    barres: p.barres ?? [],
                  })
                }
              >
                <Plus className="size-3.5" /> {p.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      <StrumModal chord={openChord} onClose={() => setOpenChord(null)} />
    </div>
  );
}
