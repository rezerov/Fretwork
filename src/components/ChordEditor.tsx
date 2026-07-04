"use client";

import { useState } from "react";
import { Plus, Trash2, Volume2, AudioLines } from "lucide-react";
import Fretboard from "./Fretboard";
import { strumChord, arpeggiateChord } from "@/lib/guitar-audio";
import type { Barre, FretArray } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Props {
  initial?: {
    name: string;
    frets: FretArray;
    baseFret: number;
    barres?: Barre[];
    notes?: string;
  };
  onSave: (data: {
    name: string;
    frets: FretArray;
    baseFret: number;
    barres: Barre[];
    notes: string;
  }) => void;
  onCancel: () => void;
}

const STRINGS = ["E (low)", "A", "D", "G", "B", "e (high)"];

export default function ChordEditor({ initial, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [baseFret, setBaseFret] = useState(initial?.baseFret ?? 1);
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [frets, setFrets] = useState<FretArray>(
    initial?.frets ?? [-1, 3, 2, 0, 1, 0]
  );
  const [barres, setBarres] = useState<Barre[]>(initial?.barres ?? []);

  function setString(i: number, value: number) {
    setFrets((f) => {
      const next = [...f] as FretArray;
      next[i] = value;
      return next;
    });
  }

  const fretOptions = [0, 1, 2, 3, 4].map((d) => baseFret + d);

  function addBarre() {
    setBarres((b) => [...b, { fret: baseFret, from: 0, to: 5 }]);
  }
  function updateBarre(i: number, patch: Partial<Barre>) {
    setBarres((b) => b.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  }
  function removeBarre(i: number) {
    setBarres((b) => b.filter((_, idx) => idx !== i));
  }

  return (
    <div className="mb-4 flex flex-col gap-5 rounded-xl border bg-card p-5 shadow-sm md:flex-row md:gap-8">
      <div className="flex-1 space-y-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cname">Chord name</Label>
          <Input
            id="cname"
            value={name}
            placeholder="e.g. C, G7, Fmaj7, Bm"
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="base">Base fret (top of diagram)</Label>
          <Input
            id="base"
            type="number"
            min={1}
            max={20}
            value={baseFret}
            onChange={(e) => setBaseFret(Math.max(1, Number(e.target.value) || 1))}
            className="w-28"
          />
        </div>

        <div className="space-y-2">
          <Label>Per string</Label>
          {STRINGS.map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <span className="w-16 text-sm text-muted-foreground">{s}</span>
              <Select
                value={String(frets[i])}
                onValueChange={(v) => setString(i, Number(v))}
              >
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-1">× mute</SelectItem>
                  <SelectItem value="0">open</SelectItem>
                  {fretOptions.map((fr) => (
                    <SelectItem key={fr} value={String(fr)}>
                      fret {fr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Barres</Label>
            <Button variant="outline" size="sm" onClick={addBarre}>
              <Plus className="size-3.5" /> Add barre
            </Button>
          </div>
          {barres.length === 0 && (
            <p className="text-xs text-muted-foreground">
              For barre chords (F, Bm, B…), add a bar across strings at one fret.
            </p>
          )}
          {barres.map((b, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">fret</span>
              <Select value={String(b.fret)} onValueChange={(v) => updateBarre(i, { fret: Number(v) })}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fretOptions.map((fr) => (
                    <SelectItem key={fr} value={String(fr)}>
                      {fr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-xs text-muted-foreground">from</span>
              <Select value={String(b.from)} onValueChange={(v) => updateBarre(i, { from: Number(v) })}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STRINGS.map((s, idx) => (
                    <SelectItem key={idx} value={String(idx)}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-xs text-muted-foreground">to</span>
              <Select value={String(b.to)} onValueChange={(v) => updateBarre(i, { to: Number(v) })}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STRINGS.map((s, idx) => (
                    <SelectItem key={idx} value={String(idx)}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="ghost" size="icon" onClick={() => removeBarre(i)}>
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="notes">Notes (optional)</Label>
          <Textarea
            id="notes"
            value={notes}
            placeholder="Fingering tips, where it shows up, etc."
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Label>Preview</Label>
        <div className="rounded-lg border bg-background p-3">
          <Fretboard frets={frets} baseFret={baseFret} barres={barres} scale={1.6} />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => strumChord(frets)}>
            <Volume2 className="size-4" /> Strum
          </Button>
          <Button variant="outline" size="sm" onClick={() => arpeggiateChord(frets)}>
            <AudioLines className="size-4" /> Arpeggio
          </Button>
        </div>
        <div className="mt-auto flex gap-2 self-stretch">
          <Button variant="ghost" className="flex-1" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={!name.trim()}
            onClick={() =>
              onSave({ name: name.trim(), frets, baseFret, barres, notes: notes.trim() })
            }
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
