// Shared data types for the app.

// Fret values per string, ordered low-E (6th) -> high-E (1st), 6 entries.
//   -1 = muted (x)
//    0 = open
//   >0 = absolute fret number pressed
export type FretArray = [number, number, number, number, number, number];

// A barre: one finger pressing several strings at the same fret.
// from/to are string indices 0..5 (low E -> high E), inclusive.
export interface Barre {
  fret: number;
  from: number;
  to: number;
}

export interface Chord {
  id: string;
  name: string;
  frets: FretArray;
  baseFret: number; // lowest fret shown in the diagram (1 for open chords)
  barres?: Barre[];
  notes?: string;
  createdAt: number;
}

export interface EarEntry {
  id: string;
  title: string;
  key: string;
  progression: string;
  notes?: string;
  createdAt: number;
}

export interface RoutineSection {
  label: string;
  seconds: number;
}

export interface Routine {
  id: string;
  name: string;
  sections: RoutineSection[];
  createdAt: number;
}

// Strumming pattern: 8 slots = eighth notes across one 4/4 bar.
//   "D" = down, "U" = up, "-" = rest/skip
export type StrumSlot = "D" | "U" | "-";

export interface StrumPattern {
  id: string;
  name: string;
  slots: StrumSlot[]; // length 8
  bpm: number;
  createdAt: number;
}
