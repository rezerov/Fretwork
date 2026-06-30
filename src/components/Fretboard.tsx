import type { Barre, FretArray } from "@/lib/types";

interface Props {
  frets: FretArray; // index 0 = low E (leftmost), index 5 = high E (rightmost)
  baseFret: number; // topmost fret shown in diagram
  barres?: Barre[];
  fretsShown?: number;
  scale?: number; // multiplier, 1 = default
}

const STRING_LABELS = ["E", "A", "D", "G", "B", "e"];

const GRID = "var(--foreground)";
const DIM = "var(--muted-foreground)";
const DOT = "var(--primary)";

export default function Fretboard({
  frets,
  baseFret,
  barres = [],
  fretsShown = 5,
  scale = 1,
}: Props) {
  const cols = 6;
  const cellW = 22 * scale;
  const cellH = 26 * scale;
  const padX = 18 * scale;
  const padTop = 26 * scale;
  const padBottom = 16 * scale;
  const gridW = cellW * (cols - 1);
  const gridH = cellH * fretsShown;
  const w = gridW + padX * 2;
  const h = gridH + padTop + padBottom;

  const x = (s: number) => padX + s * cellW;
  const yTop = padTop;
  const dotR = 8 * scale;
  const showNut = baseFret <= 1;

  // strings covered by a barre at a given fret -> skip individual dots
  const covered = (s: number, fret: number) =>
    barres.some((b) => b.fret === fret && s >= Math.min(b.from, b.to) && s <= Math.max(b.from, b.to));

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      {/* fret rows */}
      {Array.from({ length: fretsShown + 1 }).map((_, i) => (
        <line
          key={`f${i}`}
          x1={padX}
          x2={padX + gridW}
          y1={yTop + i * cellH}
          y2={yTop + i * cellH}
          stroke={GRID}
          strokeOpacity={i === 0 && showNut ? 0.85 : 0.28}
          strokeWidth={i === 0 && showNut ? 4 * scale : 1.4 * scale}
          strokeLinecap="round"
        />
      ))}
      {/* strings */}
      {Array.from({ length: cols }).map((_, s) => (
        <line
          key={`s${s}`}
          x1={x(s)}
          x2={x(s)}
          y1={yTop}
          y2={yTop + gridH}
          stroke={GRID}
          strokeOpacity={0.28}
          strokeWidth={1.4 * scale}
        />
      ))}

      {/* base fret label */}
      {!showNut && (
        <text
          x={padX - 6 * scale}
          y={yTop + cellH * 0.7}
          fontSize={11 * scale}
          fill={DIM}
          textAnchor="end"
        >
          {baseFret}fr
        </text>
      )}

      {/* barres */}
      {barres.map((b, i) => {
        const rowIndex = b.fret - baseFret;
        if (rowIndex < 0 || rowIndex >= fretsShown) return null;
        const cy = yTop + rowIndex * cellH + cellH / 2;
        const sLo = Math.min(b.from, b.to);
        const sHi = Math.max(b.from, b.to);
        return (
          <rect
            key={`b${i}`}
            x={x(sLo) - dotR}
            y={cy - dotR}
            width={x(sHi) - x(sLo) + dotR * 2}
            height={dotR * 2}
            rx={dotR}
            fill={DOT}
          />
        );
      })}

      {/* markers */}
      {frets.map((v, s) => {
        const cx = x(s);
        if (v === -1) {
          return (
            <text key={`m${s}`} x={cx} y={padTop - 8 * scale} fontSize={13 * scale} fill={DIM} textAnchor="middle">
              ×
            </text>
          );
        }
        if (v === 0) {
          return (
            <circle key={`m${s}`} cx={cx} cy={padTop - 11 * scale} r={5 * scale} fill="none" stroke={DIM} strokeWidth={1.4 * scale} />
          );
        }
        if (covered(s, v)) return null;
        const rowIndex = v - baseFret;
        if (rowIndex < 0 || rowIndex >= fretsShown) return null;
        const cy = yTop + rowIndex * cellH + cellH / 2;
        return <circle key={`m${s}`} cx={cx} cy={cy} r={dotR} fill={DOT} />;
      })}

      {/* string labels */}
      {STRING_LABELS.map((lbl, s) => (
        <text key={`l${s}`} x={x(s)} y={h - 3 * scale} fontSize={10 * scale} fill={DIM} textAnchor="middle">
          {lbl}
        </text>
      ))}
    </svg>
  );
}
