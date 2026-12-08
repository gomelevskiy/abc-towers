import type { Color } from '../../core/types';

export const FLOWER_FILL: Record<Color, string> = { red: '#ef4444', blue: '#3b82f6', yellow: '#facc15' };
const FLOWER_LINE: Record<Color, string> = { red: '#b91c1c', blue: '#1d4ed8', yellow: '#ca8a04' };
const FLOWER_LIGHT: Record<Color, string> = { red: '#fca5a5', blue: '#93c5fd', yellow: '#fef08a' };

export function Flower({ size, color }: { size: number; color: Color }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={88} rx={18} ry={4} fill="#14532d" opacity={0.15} />
      <path d="M50 50 C 49 64 51 76 50 88" stroke="#16a34a" strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M49 76 C 40 66 30 68 28 72 C 34 78 42 80 49 76 Z" fill="#4ade80" stroke="#15803d" strokeWidth={2} strokeLinejoin="round" />
      <path d="M51 70 C 58 62 68 62 70 66 C 64 72 58 73 51 70 Z" fill="#4ade80" stroke="#15803d" strokeWidth={2} strokeLinejoin="round" />
      <g transform="translate(0 4)">
        {[0, 72, 144, 216, 288].map((a) => (
          <g key={a} transform={`rotate(${a} 50 40)`}>
            <ellipse cx={50} cy={25} rx={10} ry={13} fill={FLOWER_FILL[color]} stroke={FLOWER_LINE[color]} strokeWidth={2} />
            <path d="M50 30 C 48.5 26 48.5 22 50 18" stroke={FLOWER_LIGHT[color]} strokeWidth={2.2} strokeLinecap="round" fill="none" />
          </g>
        ))}
        <circle cx={50} cy={40} r={9} fill="#fde68a" stroke="#d97706" strokeWidth={2} />
        <circle cx={47} cy={37} r={2.5} fill="#fff" opacity={0.8} />
      </g>
    </g>
  );
}

/** Золотой ключик в сиянии. */
export function Key({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <circle cx={50} cy={50} r={38} fill="#fef9c3" opacity={0.85} />
      <circle cx={50} cy={50} r={30} fill="#fef08a" opacity={0.5} />
      <g stroke="#b45309" strokeWidth={2.2} strokeLinejoin="round">
        <path d="M44 45 H 82 C 84 45 85 46 85 48 V 52 C 85 54 84 55 82 55 H 80 V 64 C 80 66 79 67 77 67 H 75 C 73 67 72 66 72 64 V 55 H 68 V 61 C 68 63 67 64 65 64 H 63 C 61 64 60 63 60 61 V 55 H 44 Z" fill="#fbbf24" />
        <circle cx={32} cy={50} r={16} fill="#fbbf24" />
        <circle cx={32} cy={50} r={7} fill="#fef9c3" />
      </g>
      <path d="M22 42 C 24 38 28 36 32 36 M50 48 H 78" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
      <path d="M78 26 l 2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#fff" stroke="#f59e0b" strokeWidth={1} />
    </g>
  );
}

/** Решётка ворот с замочком поверх двери замка (§4.2). */
export function Gate({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <path d="M40 88 V 74 a10 10 0 0 1 20 0 V 88 Z" fill="#6b5b7b" opacity={0.35} />
      <g stroke="#475569" strokeWidth={1.2}>
        {[44, 50, 56].map((x) => (
          <rect key={x} x={x - 2} y={x === 50 ? 64 : 66} width={4} height={x === 50 ? 24 : 22} rx={1.5} fill="#94a3b8" />
        ))}
        <rect x={40} y={73} width={20} height={4} rx={2} fill="#94a3b8" />
        <rect x={40} y={82} width={20} height={4} rx={2} fill="#94a3b8" />
      </g>
      <path d="M44.5 52 V 47 a5.5 5.5 0 0 1 11 0 V 52" fill="none" stroke="#94a3b8" strokeWidth={3.4} strokeLinecap="round" />
      <rect x={41} y={51} width={18} height={14} rx={4} fill="#fbbf24" stroke="#b45309" strokeWidth={2} />
      <circle cx={50} cy={56.5} r={2} fill="#78350f" />
      <path d="M50 57 V 61" stroke="#78350f" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

/** Где на ягодке стоят точки: одна — в центре, две — рядом, три — треугольником (§4.8). Без цифр. */
const DOT_SPOTS: Record<number, [number, number][]> = {
  1: [[50, 58]],
  2: [[38, 58], [62, 58]],
  3: [[50, 45], [37, 66], [63, 66]],
};
export const dotSpots = (dots: number): [number, number][] => DOT_SPOTS[dots] ?? [];

/** Ягодка с 1–3 крупными белыми точками — для «собери по порядку» (§4.8). Малиново-розовая, чтобы не путать с красным яблочком. */
export function Berry({ size, dots }: { size: number; dots: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={90} rx={26} ry={4} fill="#3b1f47" opacity={0.15} />
      <path d="M50 30 C 49 22 52 16 57 12" stroke="#15803d" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M50 28 C 40 18 28 20 24 26 C 32 32 42 32 50 28 Z" fill="#4ade80" stroke="#15803d" strokeWidth={2} strokeLinejoin="round" />
      <path d="M52 27 C 60 19 72 20 76 25 C 68 31 59 31 52 27 Z" fill="#4ade80" stroke="#15803d" strokeWidth={2} strokeLinejoin="round" />
      <circle cx={50} cy={58} r={31} fill="#ec4899" stroke="#831843" strokeWidth={2.6} />
      <path d="M50 85 A 27 27 0 0 0 77 58" fill="none" stroke="#9d174d" strokeWidth={5} strokeLinecap="round" opacity={0.3} />
      <ellipse cx={36} cy={40} rx={8} ry={5} fill="#fff" opacity={0.55} transform="rotate(-30 36 40)" />
      {dotSpots(dots).map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={7.5} fill="#fff" stroke="#701a3e" strokeWidth={2.2} />
      ))}
    </g>
  );
}

/** Пустая клеточка значка: бледный кружок с теми же точками — какую ягодку ждём. */
export function BerryDots({ size, dots }: { size: number; dots: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <circle cx={50} cy={58} r={31} fill="#fff1f2" stroke="#fda4af" strokeWidth={3} strokeDasharray="6 5" />
      {dotSpots(dots).map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={7.5} fill="#db2777" />
      ))}
    </g>
  );
}

const ARCH_OUTER = 'M8 90 V 50 A 42 42 0 0 1 92 50 V 90 H 75 V 52 A 25 25 0 0 0 25 52 V 90 Z';
const ARCH_INNER = 'M25 90 V 52 A 25 25 0 0 1 75 52 V 90 Z';

/**
 * Туннель-арка (§4.8). back — тёмный проход (под героем), front — каменная арка (над героем: герой проходит сквозь),
 * whole — целиком (значок). passed — арку прошли: она светится и искрится.
 */
export function Arch({ size, part = 'whole', passed = false }: { size: number; part?: 'back' | 'front' | 'whole'; passed?: boolean }) {
  const back = (
    <g>
      <ellipse cx={50} cy={90} rx={42} ry={5} fill="#3b1f47" opacity={0.15} />
      <path d={ARCH_INNER} fill="#4c1d95" opacity={0.42} />
    </g>
  );
  const stones = [-80, -55, -30, -5, 20, 45, 70].map((a) => {
    const r = ((a - 90) * Math.PI) / 180;
    const c = Math.cos(r);
    const sn = Math.sin(r);
    return `M${(50 + 25 * c).toFixed(1)} ${(52 + 25 * sn).toFixed(1)} L ${(50 + 42 * c).toFixed(1)} ${(50 + 42 * sn).toFixed(1)}`;
  });
  const front = (
    <g>
      {passed && <path d={ARCH_OUTER} fill="none" stroke="#fde047" strokeWidth={9} strokeLinejoin="round" opacity={0.75} />}
      <path d={ARCH_OUTER} fill={passed ? '#ddd6fe' : '#c4b5fd'} stroke="#6d28d9" strokeWidth={2.6} strokeLinejoin="round" />
      <path d={stones.join(' ')} stroke="#7c3aed" strokeWidth={1.6} opacity={0.55} />
      <path d="M8 70 H 25 M75 70 H 92 M8 80 H 25 M75 80 H 92" stroke="#7c3aed" strokeWidth={1.6} opacity={0.5} />
      <path d="M15 42 A 36 36 0 0 1 40 16" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      {/* Цветочки на макушке арки. */}
      {[
        [31, 14, '#f472b6'],
        [50, 8, '#facc15'],
        [69, 14, '#60a5fa'],
      ].map(([x, y, fill]) => (
        <g key={String(x)}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={(x as number) + 4 * Math.cos((a * Math.PI) / 180)} cy={(y as number) + 4 * Math.sin((a * Math.PI) / 180)} r={3} fill={fill as string} />
          ))}
          <circle cx={x as number} cy={y as number} r={2.4} fill="#fff7ed" />
        </g>
      ))}
      {passed && (
        <g fill="#fde047" stroke="#ca8a04" strokeWidth={1}>
          <path d="M8 28 l 2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" />
          <path d="M90 24 l 2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" />
        </g>
      )}
    </g>
  );
  return (
    <g transform={`scale(${size / 100})`}>
      {part !== 'front' && back}
      {part !== 'back' && front}
    </g>
  );
}
