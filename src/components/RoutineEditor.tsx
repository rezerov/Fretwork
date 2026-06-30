"use client";

import { useState } from "react";
import { Plus, ArrowUp, ArrowDown, X } from "lucide-react";
import type { RoutineSection } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  initial?: { name: string; sections: RoutineSection[] };
  onSave: (data: { name: string; sections: RoutineSection[] }) => void;
  onCancel: () => void;
}

interface Draft {
  label: string;
  min: number;
  sec: number;
}

function fmtTotal(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

export default function RoutineEditor({ initial, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [rows, setRows] = useState<Draft[]>(
    initial
      ? initial.sections.map((s) => ({
          label: s.label,
          min: Math.floor(s.seconds / 60),
          sec: s.seconds % 60,
        }))
      : [{ label: "", min: 2, sec: 0 }]
  );

  function update(i: number, patch: Partial<Draft>) {
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }
  function remove(i: number) {
    setRows((r) => r.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    setRows((r) => {
      const j = i + dir;
      if (j < 0 || j >= r.length) return r;
      const n = [...r];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  }
  function add() {
    setRows((r) => [...r, { label: "", min: 2, sec: 0 }]);
  }

  const total = rows.reduce((sum, r) => sum + r.min * 60 + r.sec, 0);
  const valid =
    name.trim() &&
    rows.length > 0 &&
    rows.every((r) => r.label.trim() && r.min * 60 + r.sec > 0);

  return (
    <Card className="gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="rname">Routine name</Label>
        <Input id="rname" value={name} placeholder="30-min strumming" onChange={(e) => setName(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label>Sections</Label>
        <div className="flex flex-col gap-2">
          {rows.map((row, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <Input
                className="min-w-40 flex-1"
                value={row.label}
                placeholder="e.g. Strum Wonderwall"
                onChange={(e) => update(i, { label: e.target.value })}
              />
              <Input
                className="w-16"
                type="number"
                min={0}
                value={row.min}
                onChange={(e) => update(i, { min: Math.max(0, Number(e.target.value) || 0) })}
              />
              <span className="text-xs text-muted-foreground">m</span>
              <Input
                className="w-16"
                type="number"
                min={0}
                max={59}
                value={row.sec}
                onChange={(e) => update(i, { sec: Math.min(59, Math.max(0, Number(e.target.value) || 0)) })}
              />
              <span className="text-xs text-muted-foreground">s</span>
              <Button variant="ghost" size="icon" onClick={() => move(i, -1)}>
                <ArrowUp className="size-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => move(i, 1)}>
                <ArrowDown className="size-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => remove(i)}>
                <X className="size-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={add}>
          <Plus className="size-4" /> Add section
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Total: {fmtTotal(total)}</span>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() =>
              onSave({
                name: name.trim(),
                sections: rows.map((r) => ({ label: r.label.trim(), seconds: r.min * 60 + r.sec })),
              })
            }
          >
            Save routine
          </Button>
        </div>
      </div>
    </Card>
  );
}
