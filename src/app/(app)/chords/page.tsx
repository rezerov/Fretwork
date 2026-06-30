"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Zap, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { watchChords, addChord, deleteChord } from "@/lib/db";
import { PRESET_CHORDS } from "@/lib/presets";
import type { Chord } from "@/lib/types";
import Fretboard from "@/components/Fretboard";
import ChordEditor from "@/components/ChordEditor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ChordsPage() {
  const { user } = useAuth();
  const [chords, setChords] = useState<Chord[]>([]);
  const [adding, setAdding] = useState(false);
  const [loaded, setLoaded] = useState(false);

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
            <Card key={c.id} className="group items-center gap-3 p-4 text-center">
              <div className="font-semibold">{c.name}</div>
              <Fretboard frets={c.frets} baseFret={c.baseFret} barres={c.barres} scale={1.2} />
              {c.notes && (
                <p className="text-xs text-muted-foreground">{c.notes}</p>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="opacity-0 transition-opacity group-hover:opacity-100"
                onClick={() => deleteChord(user.uid, c.id)}
              >
                <Trash2 className="size-3.5 text-destructive" /> Delete
              </Button>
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
    </div>
  );
}
