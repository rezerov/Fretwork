// Scale & mode definitions. Intervals are semitones from the root.

export const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

export interface Scale {
  name: string;
  intervals: number[];
  // degree labels aligned to intervals (for display)
  degrees: string[];
}

export const SCALES: Scale[] = [
  { name: "Major (Ionian)", intervals: [0, 2, 4, 5, 7, 9, 11], degrees: ["1", "2", "3", "4", "5", "6", "7"] },
  { name: "Dorian", intervals: [0, 2, 3, 5, 7, 9, 10], degrees: ["1", "2", "♭3", "4", "5", "6", "♭7"] },
  { name: "Phrygian", intervals: [0, 1, 3, 5, 7, 8, 10], degrees: ["1", "♭2", "♭3", "4", "5", "♭6", "♭7"] },
  { name: "Lydian", intervals: [0, 2, 4, 6, 7, 9, 11], degrees: ["1", "2", "3", "♯4", "5", "6", "7"] },
  { name: "Mixolydian", intervals: [0, 2, 4, 5, 7, 9, 10], degrees: ["1", "2", "3", "4", "5", "6", "♭7"] },
  { name: "Minor (Aeolian)", intervals: [0, 2, 3, 5, 7, 8, 10], degrees: ["1", "2", "♭3", "4", "5", "♭6", "♭7"] },
  { name: "Locrian", intervals: [0, 1, 3, 5, 6, 8, 10], degrees: ["1", "♭2", "♭3", "4", "♭5", "♭6", "♭7"] },
  { name: "Major Pentatonic", intervals: [0, 2, 4, 7, 9], degrees: ["1", "2", "3", "5", "6"] },
  { name: "Minor Pentatonic", intervals: [0, 3, 5, 7, 10], degrees: ["1", "♭3", "4", "5", "♭7"] },
  { name: "Blues", intervals: [0, 3, 5, 6, 7, 10], degrees: ["1", "♭3", "4", "♭5", "5", "♭7"] },
  { name: "Harmonic Minor", intervals: [0, 2, 3, 5, 7, 8, 11], degrees: ["1", "2", "♭3", "4", "5", "♭6", "7"] },
];

// Given a root pitch-class and a scale, returns a map from pitch-class (0-11)
// to its degree label, for notes that are in the scale.
export function scaleDegreeMap(rootPc: number, scale: Scale): Map<number, string> {
  const m = new Map<number, string>();
  scale.intervals.forEach((iv, idx) => {
    m.set((rootPc + iv) % 12, scale.degrees[idx]);
  });
  return m;
}
