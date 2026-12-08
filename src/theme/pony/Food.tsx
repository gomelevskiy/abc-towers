import { Apple } from './Scenery';

/** Травка — еда, которая не кончается (§7). */
export function Grass({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={84} rx={34} ry={8} fill="#86efac" />
      {[
        'M30 84 C 26 64, 18 52, 12 46 C 26 50, 34 62, 38 84 Z',
        'M40 84 C 38 58, 34 38, 30 22 C 44 38, 48 60, 48 84 Z',
        'M50 84 C 52 56, 58 36, 66 18 C 64 40, 60 62, 58 84 Z',
        'M60 84 C 64 66, 74 54, 86 48 C 78 60, 70 70, 68 84 Z',
      ].map((d) => (
        <path key={d} d={d} fill="#4ade80" stroke="#15803d" strokeWidth={2.4} strokeLinejoin="round" />
      ))}
      <circle cx={30} cy={24} r={5.5} fill="#fbcfe8" stroke="#ec4899" strokeWidth={1.4} />
      <circle cx={30} cy={24} r={2} fill="#fde047" />
    </g>
  );
}

/** Где в корзинке видны яблочки: показываем до пяти, остальные «под ними». */
const APPLE_SPOTS = [
  [30, 34],
  [50, 30],
  [70, 34],
  [40, 22],
  [60, 22],
];

/** Корзинка с яблочками из уровней «собери яблочки» (§7). Пустая — просто корзинка. */
export function Basket({ size, apples }: { size: number; apples: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      {APPLE_SPOTS.slice(0, Math.min(apples, APPLE_SPOTS.length)).map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x - 18} ${y - 20}) scale(0.36)`}>
          <Apple size={100} />
        </g>
      ))}
      <path d="M14 44 H 86 L 79 84 C 78.5 86.5 76.5 88 74 88 H 26 C 23.5 88 21.5 86.5 21 84 Z" fill="#f2a65a" stroke="#9a4a12" strokeWidth={3} strokeLinejoin="round" />
      {[57, 70].map((y) => (
        <path key={y} d={`M${16 + (y - 44) * 0.2} ${y} H${84 - (y - 44) * 0.2}`} stroke="#c56a22" strokeWidth={3} />
      ))}
      {[34, 50, 66].map((x) => (
        <path key={x} d={`M${x} 46 L${x + (x - 50) * 0.1} 86`} stroke="#c56a22" strokeWidth={3} />
      ))}
      <path d="M22 52 L 25 80" stroke="#fde2c0" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <rect x={10} y={39} width={80} height={9} rx={4.5} fill="#f8c27a" stroke="#9a4a12" strokeWidth={3} />
      <path d="M16 42.5 H 40" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}
