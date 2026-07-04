// Tone presets — control how bright/warm the guitar sounds.
// cutoff = master lowpass frequency in Hz (lower = warmer/darker).

export interface Tone {
  label: string;
  desc: string;
  cutoff: number;
}

export const TONES: Record<string, Tone> = {
  mellow: { label: "Mellow", desc: "Soft & dark", cutoff: 1300 },
  warm: { label: "Warm", desc: "Rounded", cutoff: 1900 },
  balanced: { label: "Balanced", desc: "Neutral", cutoff: 2700 },
  bright: { label: "Bright", desc: "Crisp & open", cutoff: 4200 },
};

export type ToneKey = keyof typeof TONES;
export const DEFAULT_TONE: ToneKey = "warm";
