import type { Barre, FretArray } from "./types";

// Common chords for quick seeding. frets: low-E -> high-E.
export const PRESET_CHORDS: {
  name: string;
  frets: FretArray;
  baseFret: number;
  barres?: Barre[];
}[] = [
  { name: "C", frets: [-1, 3, 2, 0, 1, 0], baseFret: 1 },
  { name: "A", frets: [-1, 0, 2, 2, 2, 0], baseFret: 1 },
  { name: "G", frets: [3, 2, 0, 0, 0, 3], baseFret: 1 },
  { name: "E", frets: [0, 2, 2, 1, 0, 0], baseFret: 1 },
  { name: "D", frets: [-1, -1, 0, 2, 3, 2], baseFret: 1 },
  { name: "Am", frets: [-1, 0, 2, 2, 1, 0], baseFret: 1 },
  { name: "Em", frets: [0, 2, 2, 0, 0, 0], baseFret: 1 },
  { name: "Dm", frets: [-1, -1, 0, 2, 3, 1], baseFret: 1 },
  {
    name: "F",
    frets: [1, 3, 3, 2, 1, 1],
    baseFret: 1,
    barres: [{ fret: 1, from: 0, to: 5 }],
  },
  {
    name: "Bm",
    frets: [-1, 2, 4, 4, 3, 2],
    baseFret: 2,
    barres: [{ fret: 2, from: 1, to: 5 }],
  },
  {
    name: "B",
    frets: [-1, 2, 4, 4, 4, 2],
    baseFret: 2,
    barres: [{ fret: 2, from: 1, to: 5 }],
  },
];
