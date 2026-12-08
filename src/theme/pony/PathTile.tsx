import type { Cell, Dir } from '../../core/types';

interface Props {
  at: Cell;
  size: number;
  sides: readonly Dir[];
}

/** Тропинка-облачко: светлая дорожка с розовой каймой и пунктиром-«следами» по середине. */
const EDGE = '#f5b8d6';
const ROAD = '#fffaf3';
const DOTS = '#f9a8d4';

export function PathTile({ at, size, sides }: Props) {
  const cx = at.x * size + size / 2;
  const cy = at.y * size + size / 2;
  const half = size / 2;
  const w = size * 0.42;
  const e = size * 0.045;
  const bridge = (s: Dir, pad: number) => {
    switch (s) {
      case 'left':
        return { x: cx - half, y: cy - w / 2 - pad, width: half, height: w + 2 * pad };
      case 'right':
        return { x: cx, y: cy - w / 2 - pad, width: half, height: w + 2 * pad };
      case 'up':
        return { x: cx - w / 2 - pad, y: cy - half, width: w + 2 * pad, height: half };
      case 'down':
        return { x: cx - w / 2 - pad, y: cy, width: w + 2 * pad, height: half };
    }
  };
  const edge = (s: Dir) => {
    switch (s) {
      case 'left':
        return { x2: cx - half, y2: cy };
      case 'right':
        return { x2: cx + half, y2: cy };
      case 'up':
        return { x2: cx, y2: cy - half };
      case 'down':
        return { x2: cx, y2: cy + half };
    }
  };
  const r = size * 0.29;
  return (
    <g>
      {/* Кайма: те же фигуры чуть шире, под дорожкой; стыки соседних клеток без швов. */}
      {sides.map((s) => (
        <rect key={`e-${s}`} {...bridge(s, e)} fill={EDGE} />
      ))}
      <circle cx={cx} cy={cy + e * 0.6} r={r + e} fill={EDGE} />
      {sides.map((s) => (
        <rect key={s} {...bridge(s, 0)} fill={ROAD} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill={ROAD} />
      {sides.map((s) => (
        <line
          key={`l-${s}`}
          x1={cx}
          y1={cy}
          {...edge(s)}
          stroke={DOTS}
          strokeWidth={size * 0.05}
          strokeDasharray={`0 ${size * 0.125}`}
          strokeLinecap="round"
        />
      ))}
      <circle cx={cx} cy={cy} r={size * 0.06} fill={DOTS} />
    </g>
  );
}
