"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Play, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import {
  watchRoutines,
  addRoutine,
  updateRoutine,
  deleteRoutine,
} from "@/lib/db";
import type { Routine } from "@/lib/types";
import RoutineEditor from "@/components/RoutineEditor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function totalSeconds(r: Routine) {
  return r.sections.reduce((s, x) => s + x.seconds, 0);
}
function fmt(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return s ? `${m}m ${s}s` : `${m}m`;
}

export default function RoutinesPage() {
  const { user } = useAuth();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [creating, setCreating] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = watchRoutines(user.uid, setRoutines);
    return () => unsub();
  }, [user]);

  if (!user) return null;

  const editing = routines.find((r) => r.id === editId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Routine</h1>
        {!creating && !editId && (
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus className="size-4" /> New routine
          </Button>
        )}
      </div>

      {creating && (
        <RoutineEditor
          onCancel={() => setCreating(false)}
          onSave={async (data) => {
            await addRoutine(user.uid, data);
            setCreating(false);
          }}
        />
      )}

      {editing && (
        <RoutineEditor
          initial={{ name: editing.name, sections: editing.sections }}
          onCancel={() => setEditId(null)}
          onSave={async (data) => {
            await updateRoutine(user.uid, editing.id, data);
            setEditId(null);
          }}
        />
      )}

      {routines.length === 0 && !creating ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          No routines yet. Build one with timed sections, then hit play.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {routines.map((r) => (
            <Card key={r.id} className="gap-3 transition-colors hover:border-primary/40">
              <div className="flex items-baseline justify-between gap-3">
                <div className="font-semibold">{r.name}</div>
                <Badge variant="muted">{fmt(totalSeconds(r))}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {r.sections.map((s) => s.label).join(" · ")}
              </p>
              <div className="flex gap-2">
                <Button size="sm" asChild>
                  <Link href={`/routines/${r.id}`}>
                    <Play className="size-4" /> Play
                  </Link>
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditId(r.id)}>
                  <Pencil className="size-4" /> Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => deleteRoutine(user.uid, r.id)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
