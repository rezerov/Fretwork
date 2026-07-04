// Guitar audio engine using Karplus-Strong plucked-string synthesis.
// No samples needed — this physically models a plucked string, so a C chord
// actually sounds like a strummed C chord.

import type { FretArray } from "./types";

// Standard tuning, open-string MIDI notes, low-E (6th) -> high-e (1st).
const OPEN_MIDI = [40, 45, 50, 55, 59, 64];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let toneNode: BiquadFilterNode | null = null;
let toneCutoff = 1900; // default (Warm); overridden by user setting
const bufferCache = new Map<number, AudioBuffer>();

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.8;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = toneCutoff;
    lp.Q.value = 0.4;
    toneNode = lp;
    master.connect(lp);
    lp.connect(ctx.destination);
  }
  return ctx;
}

export function primeGuitar() {
  const c = ac();
  if (c && c.state === "suspended") c.resume();
}

// Live-adjust the overall brightness (master lowpass cutoff, Hz).
export function setTone(cutoffHz: number) {
  toneCutoff = cutoffHz;
  if (toneNode && ctx) {
    toneNode.frequency.setTargetAtTime(cutoffHz, ctx.currentTime, 0.01);
  }
}

function midiToFreq(m: number) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// Render one plucked-string note into an AudioBuffer via Karplus-Strong.
function renderPluck(c: AudioContext, midi: number): AudioBuffer {
  const cached = bufferCache.get(midi);
  if (cached) return cached;

  const sr = c.sampleRate;
  const freq = midiToFreq(midi);
  // Lower notes ring longer.
  const seconds = 2.4 + (64 - midi) * 0.02;
  const len = Math.floor(sr * Math.max(1.5, seconds));
  const N = Math.max(2, Math.round(sr / freq));

  const buf = c.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);

  // Delay line seeded with noise (the "pluck").
  const delay = new Float32Array(N);
  for (let i = 0; i < N; i++) delay[i] = Math.random() * 2 - 1;

  // Smooth the excitation to tame the shrill initial attack (pick softness).
  for (let pass = 0; pass < 3; pass++) {
    let prev = delay[N - 1];
    for (let i = 0; i < N; i++) {
      const cur = delay[i];
      delay[i] = 0.5 * (cur + prev);
      prev = cur;
    }
  }

  const decay = 0.995; // string sustain
  let idx = 0;
  for (let n = 0; n < len; n++) {
    const cur = delay[idx];
    const next = delay[(idx + 1) % N];
    out[n] = cur;
    delay[idx] = decay * 0.5 * (cur + next); // averaging lowpass = damping
    idx = (idx + 1) % N;
  }

  // Normalize.
  let max = 0;
  for (let n = 0; n < len; n++) max = Math.max(max, Math.abs(out[n]));
  if (max > 0) {
    const g = 0.9 / max;
    for (let n = 0; n < len; n++) out[n] *= g;
  }
  // Soft release to avoid clicks.
  const fade = Math.floor(len * 0.25);
  for (let i = 0; i < fade; i++) out[len - 1 - i] *= i / fade;
  // Gentle attack fade-in (removes the harsh transient click).
  const atk = Math.floor(sr * 0.005);
  for (let i = 0; i < atk; i++) out[i] *= i / atk;

  bufferCache.set(midi, buf);
  return buf;
}

function playMidi(midi: number, whenOffset = 0, gain = 1) {
  const c = ac();
  if (!c || !master) return;
  const buf = renderPluck(c, midi);
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(g);
  g.connect(master);
  src.start(c.currentTime + whenOffset);
}

// Fret array -> sounding MIDI notes (low E -> high e), skipping muted strings.
function chordMidis(frets: FretArray): { midi: number; string: number }[] {
  return frets
    .map((f, i) => (f < 0 ? null : { midi: OPEN_MIDI[i] + f, string: i }))
    .filter((x): x is { midi: number; string: number } => x !== null);
}

// Strum a chord. Down strum = low string to high; up = reverse.
export function strumChord(
  frets: FretArray,
  opts: { up?: boolean; gapMs?: number; gain?: number } = {}
) {
  primeGuitar();
  const { up = false, gapMs = 26, gain = 0.9 } = opts;
  const notes = chordMidis(frets);
  const seq = up ? [...notes].reverse() : notes;
  seq.forEach((o, k) => playMidi(o.midi, (k * gapMs) / 1000, gain));
}

// Arpeggiate a chord — each note rings clearly, low to high.
export function arpeggiateChord(
  frets: FretArray,
  opts: { gapMs?: number; gain?: number } = {}
) {
  primeGuitar();
  const { gapMs = 165, gain = 0.95 } = opts;
  const notes = chordMidis(frets);
  notes.forEach((o, k) => playMidi(o.midi, (k * gapMs) / 1000, gain));
}

// Play a single note by absolute MIDI value (used by the scales fretboard).
export function playNoteMidi(midi: number, gain = 0.95) {
  primeGuitar();
  playMidi(midi, 0, gain);
}

// MIDI note for one string of a chord (null if muted).
export function chordStringMidi(frets: FretArray, i: number): number | null {
  const f = frets[i];
  return f < 0 ? null : OPEN_MIDI[i] + f;
}

// Play a single string of a chord (used by the interactive strum modal).
export function playChordString(frets: FretArray, i: number, gain = 0.95) {
  const m = chordStringMidi(frets, i);
  if (m != null) {
    primeGuitar();
    playMidi(m, 0, gain);
  }
}

// Play a sequence of MIDI notes ascending (e.g. a scale run).
export function playSequence(midis: number[], gapMs = 160, gain = 0.9) {
  primeGuitar();
  midis.forEach((m, k) => playMidi(m, (k * gapMs) / 1000, gain));
}

export { OPEN_MIDI, midiToFreq };
