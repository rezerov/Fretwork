"use client";

import { NOTE_NAMES, scaleDegreeMap, type Scale } from "@/lib/scales";
import { playNoteMidi } from "@/lib/guitar-audio";

const OPEN_MIDI = [40, 45, 50, 55, 59, 64]; // low E -> high e
const STRING_LABELS = ["E", "A", "D", "G", "B", "e"];
const MARKERS = [3, 5, 7, 9, 15];

interface Props {
  rootPc: number;
  scale: Scale;
  maxFret?: number;
  labelMode?: "name" | "degree" | "none";
  win?: { start: number; end: number } | null;
}

export default function ScaleFretboard({
  rootPc,
  scale,
  maxFret = 15,
  labelMode = "degree",
  win = null,
}: Props) {
  const padLeft = 22;
  const openColW = 28;
  const fretW = 42;
  const rowH = 30;
  const padTop = 16;
  const padBottom = 26;

  const nutX = padLeft + openColW;
  const gridH = rowH * 5;
  const w = nutX + maxFret * fretW + 8;
  const h = padTop + gridH + padBottom;

  const stringY = (i: number) => padTop + (5 - i) * rowH;
  const noteX = (f: number) => (f === 0 ? padLeft + openColW / 2 : nutX + (f - 0.5) * fretW);
  const midY = padTop + gridH / 2;

  const degMap = scaleDegreeMap(rootPc, scale);
  const dotR = 11;

  const dots: {
    x: number;
    y: number;
    midi: number;
    pc: number;
    root: boolean;
    label: string;
  }[] = [];
  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= maxFret; f++) {
      if (win && (f < win.start || f > win.end)) continue;
      const midi = OPEN_MIDI[s] + f;
      const pc = midi % 12;
      if (!degMap.has(pc)) continue;
      const root = pc === rootPc;
      const label =
        labelMode === "name" ? NOTE_NAMES[pc] : labelMode === "degree" ? degMap.get(pc)! : "";
      dots.push({ x: noteX(f), y: stringY(s), midi, pc, root, label });
    }
  }

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="max-w-none">
      {/* active position window */}
      {win &&
        (() => {
          const leftX = win.start === 0 ? padLeft : nutX + (win.start - 1) * fretW;
          const rightX = nutX + Math.min(win.end, maxFret) * fretW;
          return (
            <rect
              x={leftX}
              y={padTop - 4}
              width={rightX - leftX}
              height={gridH + 8}
              rx={8}
              fill="var(--primary)"
              fillOpacity={0.07}
              stroke="var(--primary)"
              strokeOpacity={0.3}
            />
          );
        })()}

      {/* inlay markers */}
      {MARKERS.filter((f) => f <= maxFret).map((f) => (
        <circle key={`i${f}`} cx={noteX(f)} cy={midY} r={4} fill="var(--muted-foreground)" opacity={0.25} />
      ))}
      {maxFret >= 12 && (
        <>
          <circle cx={noteX(12)} cy={stringY(4)} r={4} fill="var(--muted-foreground)" opacity={0.25} />
          <circle cx={noteX(12)} cy={stringY(1)} r={4} fill="var(--muted-foreground)" opacity={0.25} />
        </>
      )}

      {/* frets */}
      {Array.from({ length: maxFret + 1 }).map((_, f) => (
        <line
          key={`f${f}`}
          x1={nutX + f * fretW}
          x2={nutX + f * fretW}
          y1={padTop}
          y2={padTop + gridH}
          stroke="var(--foreground)"
          strokeOpacity={f === 0 ? 0.8 : 0.22}
          strokeWidth={f === 0 ? 3 : 1.2}
        />
      ))}
      {/* strings */}
      {Array.from({ length: 6 }).map((_, s) => (
        <line
          key={`s${s}`}
          x1={padLeft}
          x2={nutX + maxFret * fretW}
          y1={stringY(s)}
          y2={stringY(s)}
          stroke="var(--foreground)"
          strokeOpacity={0.22}
          strokeWidth={1.2}
        />
      ))}
      {/* string labels */}
      {STRING_LABELS.map((lbl, s) => (
        <text key={`l${s}`} x={padLeft - 14} y={stringY(s) + 3.5} fontSize={10} fill="var(--muted-foreground)" textAnchor="middle">
          {lbl}
        </text>
      ))}
      {/* fret numbers */}
      {[0, ...MARKERS, 12].filter((f) => f <= maxFret).map((f) => (
        <text key={`n${f}`} x={noteX(f)} y={h - 9} fontSize={9} fill="var(--muted-foreground)" textAnchor="middle">
          {f}
        </text>
      ))}

      {/* notes */}
      {dots.map((d, i) => (
        <g
          key={i}
          onClick={() => playNoteMidi(d.midi)}
          style={{ cursor: "pointer" }}
          className="transition-opacity hover:opacity-70"
        >
          <circle
            cx={d.x}
            cy={d.y}
            r={dotR}
            fill={d.root ? "var(--primary)" : "var(--secondary)"}
            stroke={d.root ? "var(--primary)" : "var(--foreground)"}
            strokeOpacity={d.root ? 1 : 0.25}
            strokeWidth={1}
          />
          {d.label && (
            <text
              x={d.x}
              y={d.y + 3.5}
              fontSize={9.5}
              fontWeight={d.root ? 700 : 500}
              fill={d.root ? "var(--primary-foreground)" : "var(--foreground)"}
              textAnchor="middle"
            >
              {d.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
