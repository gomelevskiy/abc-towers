import type { CompareMode } from '../../core/types';
import { Apple } from './Scenery';

/**
 * «Счётная поляна» (§4.9): цифры-бусины с точками и корзинки с яблоками.
 * Цифра 1–5 — учебный материал, как буквы; рядом с цифрой всегда столько же точек.
 */

/** Цвета бусин, как у счётов на фоне района (d12.jpg): 1 красная, 2 жёлтая, 3 зелёная, 4 фиолетовая, 5 синяя. */
export const DIGIT_FILL: Record<number, string> = { 1: '#f87171', 2: '#facc15', 3: '#4ade80', 4: '#c084fc', 5: '#60a5fa' };
const DIGIT_LINE: Record<number, string> = { 1: '#b91c1c', 2: '#a16207', 3: '#15803d', 4: '#7e22ce', 5: '#1d4ed8' };
const fillOf = (n: number) => DIGIT_FILL[n] ?? '#c4b5fd';
const lineOf = (n: number) => DIGIT_LINE[n] ?? '#6d28d9';

/** Точки под цифрой: до трёх — одним рядом, 4 — два по два, 5 — три и два (как на кубике, легко пересчитать). */
const ROWS: Record<number, number[]> = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2] };
function dotSpots(n: number): [number, number][] {
  const rows = ROWS[n] ?? [];
  const y0 = rows.length > 1 ? 66 : 70;
  return rows.flatMap((k, r) => Array.from({ length: k }, (_, i): [number, number] => [50 + (i - (k - 1) / 2) * 12, y0 + r * 11]));
}

function Face({ n, color, pale }: { n: number; color: string; pale: boolean }) {
  return (
    <g>
      <text
        x={50}
        y={(ROWS[n]?.length ?? 1) > 1 ? 54 : 57}
        textAnchor="middle"
        fontSize={34}
        fontWeight={800}
        fill={color}
        opacity={pale ? 0.8 : 1}
        stroke="#fff"
        strokeWidth={3}
        paintOrder="stroke"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
      >
        {n}
      </text>
      {dotSpots(n).map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={4.6} fill={color} opacity={pale ? 0.8 : 1} />
      ))}
    </g>
  );
}

/** Цифра на поле: бусина-плашка своего цвета, белая серединка, крупная цифра и под ней n точек. */
export function DigitBead({ size, n }: { size: number; n: number }) {
  const line = lineOf(n);
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={91} rx={30} ry={4} fill="#3b1f47" opacity={0.15} />
      <circle cx={50} cy={53} r={39} fill={fillOf(n)} stroke={line} strokeWidth={2.6} />
      <path d="M22 36 A 33 33 0 0 1 46 18" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      <circle cx={50} cy={55} r={29} fill="#fff" stroke={line} strokeWidth={1.6} />
      <Face n={n} color={line} pale={false} />
    </g>
  );
}

/** Пустая клеточка значка: бледный пунктирный кружок с той же цифрой и точками — какую цифру ждём. */
export function DigitSlot({ size, n }: { size: number; n: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <circle cx={50} cy={55} r={36} fill="#fff" stroke={fillOf(n)} strokeWidth={3} strokeDasharray="6 5" />
      <Face n={n} color={lineOf(n)} pale />
    </g>
  );
}

/** Где в корзинке лежат яблоки: нижний ряд и (для 4 и 5) верхний — каждое видно, их легко пересчитать. */
const APPLE_ROWS: Record<number, [number[], number[]]> = {
  1: [[50], []],
  2: [[37, 63], []],
  3: [[26, 50, 74], []],
  4: [[37, 63], [37, 63]],
  5: [[26, 50, 74], [38, 62]],
};
const APPLE_K = 0.46;
const appleAt = (cx: number, cy: number) => (
  <g key={`${cx}-${cy}`} transform={`translate(${cx - 50 * APPLE_K} ${cy - 52 * APPLE_K}) scale(${APPLE_K})`}>
    <Apple size={100} />
  </g>
);

/** Плетёная корзинка (как еда питомца, но яблоки разложены рядами). */
function BasketBody({ line = '#9a4a12' }: { line?: string }) {
  return (
    <g>
      <path d="M14 46 H 86 L 79 86 C 78.5 88.5 76.5 90 74 90 H 26 C 23.5 90 21.5 88.5 21 86 Z" fill="#f2a65a" stroke={line} strokeWidth={3} strokeLinejoin="round" />
      {[60, 73].map((y) => (
        <path key={y} d={`M${16 + (y - 46) * 0.2} ${y} H${84 - (y - 46) * 0.2}`} stroke="#c56a22" strokeWidth={3} />
      ))}
      {[34, 50, 66].map((x) => (
        <path key={x} d={`M${x} 48 L${x + (x - 50) * 0.1} 88`} stroke="#c56a22" strokeWidth={3} />
      ))}
      <path d="M22 54 L 25 82" stroke="#fde2c0" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <rect x={10} y={41} width={80} height={9} rx={4.5} fill="#f8c27a" stroke={line} strokeWidth={3} />
      <path d="M16 44.5 H 40" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}

/** Корзинка с 1–5 яблоками, без цифр: «где больше / меньше / столько же» (§4.9). */
export function AppleBasket({ size, apples }: { size: number; apples: number }) {
  const [bottom, top] = APPLE_ROWS[apples] ?? [[], []];
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={92} rx={38} ry={4} fill="#3b1f47" opacity={0.15} />
      {top.map((x) => appleAt(x, 22))}
      {bottom.map((x) => appleAt(x, 38))}
      <BasketBody />
    </g>
  );
}

/** Пустая клеточка значка: бледная пунктирная корзинка — сюда прилетит пройденная корзинка. */
export function BasketSlot({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <path
        d="M14 46 H 86 L 79 86 C 78.5 88.5 76.5 90 74 90 H 26 C 23.5 90 21.5 88.5 21 86 Z"
        fill="#fff7ed"
        stroke="#fdba74"
        strokeWidth={3}
        strokeDasharray="6 5"
        strokeLinejoin="round"
      />
      <rect x={10} y={41} width={80} height={9} rx={4.5} fill="#fff7ed" stroke="#fdba74" strokeWidth={3} strokeDasharray="6 5" />
    </g>
  );
}

/** Горка яблок «много» — плотная куча, которую не пересчитывают: её смысл — «полная», а не число. */
const HEAP: [number, number][] = [
  [22, 40], [36, 41], [50, 42], [64, 41], [78, 40],
  [29, 30], [43, 31], [57, 31], [71, 30],
  [36, 20], [50, 21], [64, 20],
  [43, 11], [57, 11],
];

/**
 * Знак задания «больше / меньше» на значке (рисунок 150×100) — отвлечённый, не совпадает ни с одной корзинкой поля:
 * БОЛЬШАЯ корзинка с горкой яблок против МАЛЕНЬКОЙ пустой корзиночки. Различие — размер и горка, а не число яблок.
 * Нужная — яркая, в сиянии; другая — бледная.
 */
export function CompareSign({ mode }: { mode: Exclude<CompareMode, 'same'> }) {
  const big = mode === 'more';
  return (
    <g>
      <circle cx={big ? 46 : 122} cy={big ? 54 : 74} r={big ? 48 : 24} fill="#fef9c3" opacity={0.9} />
      <g transform="translate(-2 6) scale(0.96)" opacity={big ? 1 : 0.4}>
        {HEAP.map(([x, y]) => (
          <g key={`${x}-${y}`} transform={`translate(${x - 50 * 0.38} ${y - 52 * 0.38}) scale(0.38)`}>
            <Apple size={100} />
          </g>
        ))}
        <BasketBody />
      </g>
      <g transform="translate(104 56) scale(0.36)" opacity={big ? 0.45 : 1}>
        <BasketBody />
      </g>
    </g>
  );
}

/**
 * «Шагомер» (§4.10): бусина числа шагов — та же цифра-бусина с точками, в своём svg (кнопка панели, карточка ленты).
 */
export function StepBead({ n, className }: { n: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <DigitBead size={100} n={n} />
    </svg>
  );
}

/** Пунктирная бусина «?» на карточке, которая ждёт число (стрелка нажата, число ещё нет). */
export function UnknownBead({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={50} cy={53} r={38} fill="#fff" stroke="#a78bfa" strokeWidth={5} strokeDasharray="10 8" />
      <text
        x={50}
        y={68}
        textAnchor="middle"
        fontSize={46}
        fontWeight={800}
        fill="#a78bfa"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
      >
        ?
      </text>
    </svg>
  );
}
