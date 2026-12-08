import type { Cell } from '../../core/types';

/** Спрайты «угадай-поляны» (§4.7): копытце-метка, радуга угаданной клетки, пунктирная дорожка. */

const HOOF =
  'M30 78 C 22 62 22 40 34 29 C 44 20 56 20 66 29 C 78 40 78 62 70 78 L 59 78 C 64 64 64 48 58 40 C 54 35 46 35 42 40 C 36 48 36 64 41 78 Z';

/**
 * Копытце-метка: крупная подкова (~60% клетки) с белой каймой и тёмным контуром, цвет — гривы героя.
 * fill — цвет подковы, line — контур.
 */
export function HoofMark({ size, fill = '#c084fc', line = '#5b21b6' }: { size: number; fill?: string; line?: string }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <path d={HOOF} fill="none" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
      <path d={HOOF} fill={fill} stroke={line} strokeWidth={4.5} strokeLinejoin="round" />
      {[
        [33, 64], [31, 50], [38, 36], [67, 64], [69, 50], [62, 36],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={2.6} fill="#f5f3ff" />
      ))}
    </g>
  );
}

const RAINBOW = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#60a5fa', '#a78bfa'];

/** Рамка выбранной клетки: светлая подушечка с толстой яркой каймой — «вот что я выбрала». */
export function MarkFrame({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <rect x={6} y={6} width={88} height={88} rx={20} fill="#fff" fillOpacity={0.45} stroke="#f59e0b" strokeWidth={6} />
      <rect x={6} y={6} width={88} height={88} rx={20} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="10 8" />
    </g>
  );
}

/** Радуга с искрами над угаданной клеткой (CSS `.fx-rainbow`). */
export function Rainbow({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      {RAINBOW.map((c, i) => {
        const r = 44 - i * 5;
        return <path key={c} d={`M${50 - r} 62 A ${r} ${r} 0 0 1 ${50 + r} 62`} fill="none" stroke={c} strokeWidth={5.5} strokeLinecap="round" />;
      })}
      {[
        [14, 20], [86, 22], [50, 4], [24, 80], [78, 82],
      ].map(([x, y], i) => (
        <path
          key={i}
          className="fx-sparkle"
          style={{ animationDelay: `${i * 0.12}s` }}
          d={`M${x} ${y - 7} L ${x + 2} ${y - 2} L ${x + 7} ${y} L ${x + 2} ${y + 2} L ${x} ${y + 7} L ${x - 2} ${y + 2} L ${x - 7} ${y} L ${x - 2} ${y - 2} Z`}
          fill="#fde047"
          stroke="#f59e0b"
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
}

/**
 * Пунктирная дорожка через центры клеток: широкая светлая подложка и пунктир.
 * Обрывается у края последней клетки (замка) — замок рисуется раньше и не должен быть перечёркнут.
 */
export function Route({ cells, cell }: { cells: readonly Cell[]; cell: number }) {
  if (cells.length < 2) return null;
  const centers = cells.map((c) => ({ x: (c.x + 0.5) * cell, y: (c.y + 0.5) * cell }));
  const [prev, last] = centers.slice(-2);
  centers[centers.length - 1] = { x: (prev.x + last.x) / 2, y: (prev.y + last.y) / 2 };
  const points = centers.map((p) => `${p.x},${p.y}`).join(' ');
  return (
    <g className="quiz-route" pointerEvents="none">
      <polyline points={points} fill="none" stroke="#fef9c3" strokeOpacity={0.7} strokeWidth={cell * 0.3} strokeLinecap="round" strokeLinejoin="round" />
      <polyline
        points={points}
        fill="none"
        stroke="#f59e0b"
        strokeWidth={cell * 0.07}
        strokeDasharray={`${cell * 0.12} ${cell * 0.12}`}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}
