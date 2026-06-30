"use client";

import Metronome from "@/components/Metronome";
import StrumTrainer from "@/components/StrumTrainer";

export default function RhythmPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Rhythm</h1>
      <Metronome />
      <StrumTrainer />
    </div>
  );
}
