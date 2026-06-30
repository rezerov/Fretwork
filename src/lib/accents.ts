// Accent presets. Each maps to CSS variable values for light & dark mode.
// fg = primary-foreground (text drawn on the accent color).

export interface AccentMode {
  primary: string;
  fg: string;
}
export interface Accent {
  label: string;
  swatch: string; // representative color for the picker swatch
  light: AccentMode;
  dark: AccentMode;
}

export const ACCENTS: Record<string, Accent> = {
  amber: {
    label: "Amber",
    swatch: "oklch(0.78 0.16 68)",
    light: { primary: "oklch(0.72 0.16 62)", fg: "oklch(0.2 0.03 60)" },
    dark: { primary: "oklch(0.78 0.16 68)", fg: "oklch(0.18 0.03 60)" },
  },
  blue: {
    label: "Blue",
    swatch: "oklch(0.62 0.16 250)",
    light: { primary: "oklch(0.6 0.16 250)", fg: "oklch(0.99 0 0)" },
    dark: { primary: "oklch(0.72 0.14 250)", fg: "oklch(0.18 0.03 250)" },
  },
  emerald: {
    label: "Emerald",
    swatch: "oklch(0.66 0.15 158)",
    light: { primary: "oklch(0.6 0.14 158)", fg: "oklch(0.99 0 0)" },
    dark: { primary: "oklch(0.74 0.15 158)", fg: "oklch(0.18 0.03 158)" },
  },
  violet: {
    label: "Violet",
    swatch: "oklch(0.62 0.2 295)",
    light: { primary: "oklch(0.58 0.2 295)", fg: "oklch(0.99 0 0)" },
    dark: { primary: "oklch(0.72 0.17 295)", fg: "oklch(0.18 0.03 295)" },
  },
  rose: {
    label: "Rose",
    swatch: "oklch(0.65 0.21 18)",
    light: { primary: "oklch(0.62 0.21 18)", fg: "oklch(0.99 0 0)" },
    dark: { primary: "oklch(0.71 0.19 18)", fg: "oklch(0.18 0.03 18)" },
  },
  teal: {
    label: "Teal",
    swatch: "oklch(0.7 0.12 195)",
    light: { primary: "oklch(0.64 0.11 195)", fg: "oklch(0.2 0.03 195)" },
    dark: { primary: "oklch(0.76 0.12 195)", fg: "oklch(0.18 0.03 195)" },
  },
};

export type AccentKey = keyof typeof ACCENTS;
export const DEFAULT_ACCENT: AccentKey = "amber";
