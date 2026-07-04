"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { watchEars, addEar } from "@/lib/db";
import type { EarEntry } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function EarTrainingPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<EarEntry[]>([]);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [keyName, setKeyName] = useState("");
  const [progression, setProgression] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const [search, setSearch] = useState("");
  const [keyFilter, setKeyFilter] = useState("all");

  useEffect(() => {
    if (!user) return;
    const unsub = watchEars(user.uid, setEntries);
    return () => unsub();
  }, [user]);

  const keys = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => e.key && set.add(e.key));
    return Array.from(set).sort();
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (keyFilter !== "all" && e.key !== keyFilter) return false;
      if (!q) return true;
      return [e.title, e.key, e.progression, e.notes]
        .filter(Boolean)
        .some((f) => f!.toLowerCase().includes(q));
    });
  }, [entries, search, keyFilter]);

  if (!user) return null;

  async function save() {
    if (!title.trim()) return;
    setBusy(true);
    await addEar(user!.uid, {
      title: title.trim(),
      key: keyName.trim(),
      progression: progression.trim(),
      notes: notes.trim(),
    });
    setTitle("");
    setKeyName("");
    setProgression("");
    setNotes("");
    setAdding(false);
    setBusy(false);
  }

  const hasFilters = search.trim() || keyFilter !== "all";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Ear Training</h1>
        <Button size="sm" onClick={() => setAdding((v) => !v)}>
          <Plus className="size-4" /> {adding ? "Close" : "Add song"}
        </Button>
      </div>

      {adding && (
        <Card className="gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Song / title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Wonderwall" />
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex w-full flex-col gap-1.5 sm:w-40">
              <Label htmlFor="key">Key</Label>
              <Input id="key" value={keyName} onChange={(e) => setKeyName(e.target.value)} placeholder="G major" />
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor="prog">Chord progression</Label>
              <Input id="prog" value={progression} onChange={(e) => setProgression(e.target.value)} placeholder="Em7 - G - Dsus4 - A7sus4" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="enotes">Notes</Label>
            <Textarea id="enotes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything you noticed by ear — capo, strum pattern, tricky bits…" />
          </div>
          <div className="flex justify-end">
            <Button disabled={busy || !title.trim()} onClick={save}>
              {busy ? "Saving…" : "Save"}
            </Button>
          </div>
        </Card>
      )}

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          Nothing logged yet. Add a song with its key, progression, and notes.
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, key, chords, notes…"
                className="pl-9"
              />
            </div>
            <Select value={keyFilter} onValueChange={setKeyFilter}>
              <SelectTrigger className="sm:w-48">
                <SelectValue placeholder="All keys" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All keys</SelectItem>
                {keys.map((k) => (
                  <SelectItem key={k} value={k}>
                    {k}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasFilters && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSearch("");
                  setKeyFilter("all");
                }}
                aria-label="Clear filters"
              >
                <X className="size-4" />
              </Button>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            {filtered.length} of {entries.length} {entries.length === 1 ? "song" : "songs"}
          </p>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
              No matches. Try a different search or key.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((e) => (
                <Card key={e.id} className="gap-3 transition-colors hover:border-primary/40">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="font-semibold">{e.title}</div>
                    {e.key && <Badge variant="muted">{e.key}</Badge>}
                  </div>
                  {e.progression && <div className="font-mono text-sm">{e.progression}</div>}
                  {e.notes && (
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">{e.notes}</p>
                  )}
                  <div className="text-xs text-muted-foreground">
                    {new Date(e.createdAt).toLocaleDateString()}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
