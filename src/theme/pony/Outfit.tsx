import { createContext, useContext, useId, type ReactNode } from 'react';
import type { Hero } from '../../pet/pet';
import { itemById, type ItemId, type Outfit } from '../../pet/outfit';
import { mix } from './color';

/**
 * Одежда питомца (§7.3): шапки, курточки, ботинки, очки — inline SVG в стиле спрайтов (пухлые формы, мягкий контур).
 * Детали рисуются ВНУТРИ групп спрайта — в голове (шапка), в мордочке (очки), в туловище (курточка), в каждой лапке
 * (ботинок). Поэтому одежда повторяет анимации героя и масштабы этапов (малыш, рог, крылья, супер) без своей подгонки.
 * Якоря (где макушка, контур тела, какая часть лапки — ботинок) — свои у единорога и дракончика, шапка — ещё и по этапу.
 */

/** Надетое на героя: провайдер в App, читает HeroSprite. Пусто — герой без одежды. */
export const OutfitContext = createContext<Outfit>({});
export const useOutfit = () => useContext(OutfitContext);

const INK = '#4a3560';

/** Пятиконечная звёздочка (копия star из Pony: Pony сам рисует одежду, импорт оттуда был бы циклом). */
const star = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.48 : r;
    return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(2)} ${(y + rr * Math.sin(a)).toFixed(2)}`;
  }).join(' ') + ' Z';

// ── Шапки ───────────────────────────────────────────────────────────────────────────────────────────
// Шапка рисуется от точки «низ по центру» (0, 0), ширина ~22, лицом вправо (герои смотрят вправо).

/** Где сидит шапка: точка макушки в координатах головы, наклон и размер. */
export interface HatFit {
  x: number;
  y: number;
  r: number;
  s: number;
}

/**
 * Единорог: у жеребёнка шапка между ушами, над чёлкой; с рогом — сдвинута на затылок (рог рисуется поверх и иначе
 * закрывал бы середину шапки); веночек и с рогом посередине — рог проходит сквозь кольцо.
 * Дракончик: макушка между рожками; рожки поверх шапки, гребешки под ней.
 * У малышей голова крупнее, но масштаб головы спрайт делает сам — отличаются только рога.
 */
export const HAT_AT: Readonly<Record<Hero, { foal: HatFit; grown: HatFit }>> = {
  pony: { foal: { x: 70.5, y: 13.2, r: 10, s: 0.95 }, grown: { x: 63.2, y: 14.6, r: -4, s: 1.05 } },
  dragon: { foal: { x: 67, y: 16.4, r: 6, s: 0.9 }, grown: { x: 66.5, y: 15.6, r: 6, s: 1 } },
};

function Beanie({ line }: { line: string }) {
  return (
    <g>
      <path d="M-10 -1 C -10.5 -9.5 -5.5 -14 0 -14 C 5.5 -14 10.5 -9.5 10 -1 Z" fill="#fb7185" stroke={line} strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M-9 -7.5 C -4 -9 4 -9 9 -7.5 L 9.6 -4.6 C 4 -6 -4 -6 -9.6 -4.6 Z" fill="#fff1f2" />
      <path d="M-6.5 -11.5 C -7.5 -9.5 -8 -7.5 -8 -5" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" fill="none" opacity={0.7} />
      <rect x={-11.5} y={-3.6} width={23} height={5} rx={2.5} fill="#fecdd3" stroke={line} strokeWidth={1.3} />
      <path d="M-8 -3 V 0.8 M-4 -3 V 0.8 M0 -3 V 0.8 M4 -3 V 0.8 M8 -3 V 0.8" stroke="#fb7185" strokeWidth={0.9} strokeLinecap="round" opacity={0.6} />
      <circle cx={0.5} cy={-15.5} r={3.8} fill="#fff" stroke={line} strokeWidth={1.3} />
      <circle cx={-0.6} cy={-16.6} r={1.2} fill="#ffe4e6" />
    </g>
  );
}

function Cap({ line }: { line: string }) {
  return (
    <g>
      <path d="M4 -1.8 C 10 -3.4 16.5 -2.4 20 0.4 C 16 2.6 9 2.4 4 1.2 Z" fill="#2563eb" stroke={line} strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M-9.5 0 C -10 -8.5 -5 -12 0.5 -12 C 6.5 -12 10 -7.5 9.8 0 Z" fill="#60a5fa" stroke={line} strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M0.5 -12 C -1 -8 -1.2 -4 -0.6 0 M0.5 -12 C 3.6 -8.4 4.6 -4.4 4.6 0" stroke="#2563eb" strokeWidth={0.9} fill="none" opacity={0.6} />
      <path d="M-6.5 -8.5 C -7.4 -6.5 -7.8 -4.5 -7.8 -2" stroke="#fff" strokeWidth={1.3} strokeLinecap="round" fill="none" opacity={0.7} />
      <circle cx={0.5} cy={-12} r={1.5} fill="#fde047" stroke={line} strokeWidth={1} />
      <path d={star(-4.2, -5.6, 2.4)} fill="#fde047" stroke={line} strokeWidth={0.6} strokeLinejoin="round" />
    </g>
  );
}

const FLOWER_COLORS = ['#f472b6', '#fde047', '#7dd3fc', '#c4b5fd', '#fb923c'];
const WREATH_AT: [number, number][] = [
  [-10, -1.2],
  [-5.2, -3.6],
  [0.2, -4.4],
  [5.4, -3.6],
  [10.2, -1.2],
];

function Flower({ x, y, c, line, r = 1.7 }: { x: number; y: number; c: string; line: string; r?: number }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => {
        const t = (a * Math.PI) / 180;
        return <circle key={a} cx={x + Math.cos(t) * r} cy={y + Math.sin(t) * r} r={r} fill={c} stroke={line} strokeWidth={0.6} />;
      })}
      <circle cx={x} cy={y} r={r * 0.75} fill="#fef08a" stroke={line} strokeWidth={0.5} />
    </g>
  );
}

function Wreath({ line }: { line: string }) {
  return (
    <g>
      <path d="M-11.5 0 C -8 -5.5 8 -5.5 11.5 0" stroke={line} strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <path d="M-11.5 0 C -8 -5.5 8 -5.5 11.5 0" stroke="#4ade80" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {[
        [-8, -2.6, -40],
        [-2.6, -4.4, -15],
        [2.8, -4.4, 15],
        [8, -2.6, 40],
      ].map(([x, y, a]) => (
        <ellipse key={x} cx={x} cy={y - 1.2} rx={1.1} ry={2} transform={`rotate(${a} ${x} ${y})`} fill="#86efac" stroke={line} strokeWidth={0.6} />
      ))}
      {WREATH_AT.map(([x, y], i) => (
        <Flower key={x} x={x} y={y} c={FLOWER_COLORS[i]} line={line} />
      ))}
    </g>
  );
}

function Crown({ line }: { line: string }) {
  return (
    <g>
      <path
        d="M-9.5 0 L -10.5 -10.5 L -5 -5.5 L 0 -13 L 5 -5.5 L 10.5 -10.5 L 9.5 0 Q 0 1.8 -9.5 0 Z"
        fill="#facc15"
        stroke="#b45309"
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <path d="M-9.6 -2.6 Q 0 -1 9.6 -2.6" stroke="#b45309" strokeWidth={0.9} fill="none" />
      <path d="M-8 -8 L -7.5 -2.8" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.75} />
      {[
        [-10.5, -10.5],
        [0, -13],
        [10.5, -10.5],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={1.6} fill="#fef9c3" stroke="#b45309" strokeWidth={0.9} />
      ))}
      <circle cx={0} cy={-5.2} r={1.9} fill="#f472b6" stroke={line} strokeWidth={0.7} />
      <circle cx={-5.6} cy={-3.2} r={1.3} fill="#38bdf8" stroke={line} strokeWidth={0.6} />
      <circle cx={5.6} cy={-3.2} r={1.3} fill="#4ade80" stroke={line} strokeWidth={0.6} />
    </g>
  );
}

function Earmuffs({ line }: { line: string }) {
  return (
    <g>
      <path d="M-10 1 Q-11 -15 0 -15 Q11 -15 10 1" fill="none" stroke={line} strokeWidth={3.8} />
      <path d="M-10 1 Q-11 -15 0 -15 Q11 -15 10 1" fill="none" stroke="#78b8f5" strokeWidth={2} />
      {[-9.5, 9.5].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={-0.8} rx={4.6} ry={5.5} fill="#bce8ff" stroke={line} strokeWidth={1.2} />
          <ellipse cx={x + 0.6} cy={-1.6} rx={2.2} ry={3.5} fill="#eefaff" />
        </g>
      ))}
    </g>
  );
}

function Sunhat({ line }: { line: string }) {
  return (
    <g>
      <ellipse cx={0.8} cy={0} rx={14} ry={3} fill="#fde68a" stroke={line} strokeWidth={1.3} />
      <path d="M-9 -0.5 Q-11 -13 0 -13 Q10 -13 9 -0.5 Q0 2 -9 -0.5 Z" fill="#fdba74" stroke={line} strokeWidth={1.3} />
      <path d="M-9 -4 Q0 -2 9 -4 L9 -1 Q0 1 -9 -1 Z" fill="#22a89c" />
      <path d="M-6 -9 Q-2 -12 4 -10" fill="none" stroke="#fff1ce" strokeWidth={1.2} strokeLinecap="round" />
    </g>
  );
}

const HATS: Record<string, (p: { line: string }) => ReactNode> = {
  beanie: Beanie, cap: Cap, wreath: Wreath, crown: Crown, earmuffs: Earmuffs, sunhat: Sunhat,
};

/** Шапка на голове героя — в координатах головы спрайта. */
/** Где на шапке брошь-звезда супер-этапа: спереди, на видной части (у кепки — над козырьком, у веночка — в центре). */
const BADGE_AT: Partial<Record<ItemId, [number, number]>> = { beanie: [3.5, -7], cap: [3, -6], wreath: [0.2, -4.6], earmuffs: [8.8, -1.6], sunhat: [2, -5] };

/**
 * Шапка на голове героя — в координатах головы спрайта.
 * badge — супер-этап: диадему закрывает шапка, поэтому на шапке золотая звезда-брошь с розовым камнем
 * (цвета диадемы), и этап остаётся узнаваемым. Корона сама — диадема, броши не нужно.
 */
export function HatOn({ item, fit, line = INK, badge = false }: { item: ItemId; fit: HatFit; line?: string; badge?: boolean }) {
  const Hat = HATS[item];
  if (!Hat) return null;
  const at = badge ? BADGE_AT[item] : undefined;
  return (
    <g className="outfit outfit--hat" transform={`translate(${fit.x} ${fit.y}) rotate(${fit.r}) scale(${fit.s})`}>
      <Hat line={line} />
      {at && (
        <g className="outfit__badge">
          <path d={star(at[0], at[1], 3.6)} fill="#facc15" stroke="#b45309" strokeWidth={0.9} strokeLinejoin="round" />
          <circle cx={at[0]} cy={at[1] + 0.3} r={1.1} fill="#f472b6" stroke="#b45309" strokeWidth={0.5} />
        </g>
      )}
    </g>
  );
}

// ── Очки ────────────────────────────────────────────────────────────────────────────────────────────

export interface EyeSpot {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

const GLASSES: Record<string, { frame: string; lens: string }> = {
  round: { frame: '#3b82f6', lens: '#bae6fd' },
  hearts: { frame: '#ec4899', lens: '#fbcfe8' },
  stars: { frame: '#f59e0b', lens: '#fef08a' },
  sunglasses: { frame: '#f97316', lens: '#34275b' },
};

const heart = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y + h * 0.95} C ${x - w * 0.55} ${y + h * 0.5} ${x - w * 1.05} ${y + h * 0.05} ${x - w * 0.95} ${y - h * 0.4} C ${x - w * 0.85} ${y - h * 0.95} ${x - w * 0.15} ${y - h * 1.05} ${x} ${y - h * 0.5} C ${x + w * 0.15} ${y - h * 1.05} ${x + w * 0.85} ${y - h * 0.95} ${x + w * 0.95} ${y - h * 0.4} C ${x + w * 1.05} ${y + h * 0.05} ${x + w * 0.55} ${y + h * 0.5} ${x} ${y + h * 0.95} Z`;

/** Звёздочка, сжатая по ширине (дальний глаз в три четверти), с толстыми лучами, чтобы глаз помещался. */
const fatStar = (x: number, y: number, r: number, sx: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.66 : r;
    return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a) * sx).toFixed(2)} ${(y + rr * Math.sin(a) + r * 0.08).toFixed(2)}`;
  }).join(' ') + ' Z';

function lensPath(kind: string, e: EyeSpot): string {
  const w = e.rx * 1.45;
  const h = e.ry * 1.22;
  if (kind === 'hearts') return heart(e.cx, e.cy + h * 0.05, w * 1.05, h * 1.05);
  if (kind === 'sunglasses') {
    return `M${e.cx - w} ${e.cy - h * 0.55} Q${e.cx} ${e.cy - h * 1.15} ${e.cx + w} ${e.cy - h * 0.55} Q${e.cx + w * 0.9} ${e.cy + h} ${e.cx} ${e.cy + h} Q${e.cx - w * 0.9} ${e.cy + h} ${e.cx - w} ${e.cy - h * 0.55} Z`;
  }
  if (kind === 'stars') return fatStar(e.cx, e.cy, h * 1.38, (w / h) * 0.95);
  return `M${e.cx - w} ${e.cy} A ${w} ${h} 0 1 0 ${e.cx + w} ${e.cy} A ${w} ${h} 0 1 0 ${e.cx - w} ${e.cy} Z`;
}

/**
 * Очки по координатам глаз: стёкла вокруг каждого глаза, перемычка между ними, дужки к ушам.
 * Стёкла прозрачные — глаза и их настроение видно.
 */
export function Glasses({ item, eyes, temples, line = INK }: { item: ItemId; eyes: readonly EyeSpot[]; temples: readonly [number, number][]; line?: string }) {
  const g = GLASSES[item];
  if (!g) return null;
  const [a, b] = [...eyes].sort((p, q) => p.cx - q.cx);
  const bridge = `M${a.cx + a.rx * 1.3} ${a.cy - a.ry * 0.35} Q ${(a.cx + b.cx) / 2 + 0.6} ${Math.min(a.cy, b.cy) - a.ry * 0.85} ${b.cx - b.rx * 1.3} ${b.cy - b.ry * 0.35}`;
  const arms = temples.map(([x, y]) => {
    const e = x < a.cx ? a : b;
    const side = x < e.cx ? -1 : 1;
    return `M${e.cx + side * e.rx * 1.35} ${e.cy - e.ry * 0.25} L ${x} ${y}`;
  });
  return (
    <g className="outfit outfit--glasses">
      {arms.map((d) => (
        <path key={d} d={d} stroke={line} strokeWidth={2.3} strokeLinecap="round" fill="none" />
      ))}
      {arms.map((d) => (
        <path key={`${d}-in`} d={d} stroke={g.frame} strokeWidth={1.1} strokeLinecap="round" fill="none" />
      ))}
      <path d={bridge} stroke={line} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <path d={bridge} stroke={g.frame} strokeWidth={1.2} strokeLinecap="round" fill="none" />
      {[a, b].map((e) => {
        const d = lensPath(item, e);
        return (
          <g key={e.cx}>
            <path d={d} fill={g.lens} opacity={item === 'sunglasses' ? 0.72 : 0.32} />
            <path d={d} fill="none" stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
            <path d={d} fill="none" stroke={g.frame} strokeWidth={1.4} strokeLinejoin="round" />
          </g>
        );
      })}
      <path
        d={`M${a.cx - a.rx * 0.9} ${a.cy - a.ry * 0.55} q ${a.rx * 0.3} ${-a.ry * 0.45} ${a.rx * 0.8} ${-a.ry * 0.55}`}
        stroke="#fff"
        strokeWidth={1}
        strokeLinecap="round"
        fill="none"
        opacity={0.85}
      />
    </g>
  );
}

// ── Курточки ────────────────────────────────────────────────────────────────────────────────────────

/** Как курточка сидит на туловище: область (обрезается контуром тела), ворот, застёжка, тень. */
export interface JacketFit {
  /** Часть тела под курточкой; итог обрезается по контуру тела (clipPath спрайта). */
  area: string;
  /** Ворот — линия у основания шеи. */
  collar: string;
  /** Пуговицы/застёжка на груди. */
  buttons: readonly [number, number][];
  /** Нижний край и край у спины — обводка курточки. */
  hem: string;
  /** Тень снизу живота (по контуру тела). */
  shade: string;
  /** Рамка, в которой рисуется узор (полоски, звёздочки). */
  box: readonly [number, number, number, number];
}

export const JACKET_AT: Readonly<Record<Hero, JacketFit>> = {
  pony: {
    area: 'M36 52 C 44 47.5 50 46.5 55 46.5 L 72 50.5 L 96 50 V 96 H 31 C 33 82 33.5 63 36 52 Z',
    collar: 'M54.5 47.2 C 60 49.2 66 50.6 71.5 50.8',
    buttons: [
      [65.4, 56.4],
      [66.2, 62.4],
      [64.6, 68.2],
    ],
    hem: 'M36 52 C 33.5 63 33 72 33.6 78',
    shade: 'M20 66 C 36 74 56 76 78 62 V 90 H 20 Z',
    box: [30, 44, 80, 80],
  },
  dragon: {
    area: 'M38 52 C 45 49 51 48 56 46.5 L 74 47.8 L 96 50 V 96 H 33 C 35 82 35.5 63 38 52 Z',
    collar: 'M56 46.6 C 62 48.4 68 48.8 74.5 47.6',
    buttons: [
      [70.2, 54.6],
      [71.4, 61],
      [68.6, 67.4],
    ],
    hem: 'M38 52 C 35.5 63 35 72 35.6 78',
    shade: 'M20 68 C 38 76 58 78 82 60 V 90 H 20 Z',
    box: [30, 44, 82, 80],
  },
};

const JACKETS: Record<string, { body: string; trim: string; button: string }> = {
  raincoat: { body: '#facc15', trim: '#fef08a', button: '#f97316' },
  sweater: { body: '#f9a8d4', trim: '#fff1f2', button: '#f472b6' },
  starjacket: { body: '#8b5cf6', trim: '#c4b5fd', button: '#fde047' },
  fleece: { body: '#2a83ba', trim: '#ebfbff', button: '#ffcb74' },
  poncho: { body: '#2aa78c', trim: '#a7f3d0', button: '#fcd34d' },
};

/** Узор ткани в рамке box: дождевик — блестящие складки, свитер — полоски, курточка — звёздочки. */
function Cloth({ item, box, line }: { item: ItemId; box: readonly [number, number, number, number]; line: string }) {
  const j = JACKETS[item];
  const [x0, y0, x1, y1] = box;
  const w = x1 - x0;
  const h = y1 - y0;
  return (
    <g>
      <rect x={x0 - 20} y={y0 - 20} width={w + 40} height={h + 40} fill={j.body} />
      {item === 'sweater' &&
        Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={x0 - 20} y={y0 + (h / 6) * i - 1} width={w + 40} height={h / 14} fill={i % 2 ? '#c4b5fd' : j.trim} />
        ))}
      {item === 'starjacket' &&
        [
          [0.18, 0.3],
          [0.42, 0.55],
          [0.62, 0.25],
          [0.3, 0.8],
          [0.78, 0.6],
          [0.55, 0.85],
          [0.08, 0.62],
        ].map(([fx, fy]) => (
          <path key={`${fx}-${fy}`} d={star(x0 + fx * w, y0 + fy * h, Math.min(w, h) * 0.07)} fill="#fde047" stroke={line} strokeWidth={0.5} strokeLinejoin="round" />
        ))}
      {item === 'fleece' && [1, 2, 3, 4].map((i) => {
        const y = y0 + i * h / 5;
        return <path key={i} d={`M${x0 - 20} ${y} Q${x0 + w / 2} ${y + h * 0.22} ${x1 + 20} ${y}`}
          fill="none" stroke="#bce8ff" strokeWidth={1.5} opacity={0.55} />;
      })}
      {item === 'poncho' && [[0.35, 0.47], [0.61, 0.69], [0.77, 0.3]].map(([x, y]) => (
        <path key={x} d="M0 -3 Q-4 2 0 3.5 Q4 2 0 -3 Z"
          transform={`translate(${x0 + w * x} ${y0 + h * y})`} fill="#ccfbf1" />
      ))}
      {item === 'raincoat' && (
        <path
          d={`M${x0 + w * 0.3} ${y0 + h * 0.2} C ${x0 + w * 0.28} ${y0 + h * 0.5} ${x0 + w * 0.32} ${y0 + h * 0.75} ${x0 + w * 0.3} ${y1}`}
          stroke="#fff"
          strokeWidth={2.2}
          strokeLinecap="round"
          fill="none"
          opacity={0.55}
        />
      )}
    </g>
  );
}

/** Курточка на туловище: ткань обрезана по контуру тела (clip — id clipPath спрайта с контуром тела). */
export function JacketOn({ item, fit, clip, body, line = INK }: { item: ItemId; fit: JacketFit; clip: string; body: string; line?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const j = JACKETS[item];
  if (!j) return null;
  const areaClip = `jacket-area-${uid}`;
  return (
    <g className="outfit outfit--jacket">
      <clipPath id={areaClip}>
        <path d={fit.area} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <g clipPath={`url(#${areaClip})`}>
          <Cloth item={item} box={fit.box} line={line} />
          <path d={fit.shade} fill={mix(j.body, line, 0.35)} opacity={0.35} />
        </g>
        <path d={fit.hem} stroke={line} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        <path d={fit.hem} stroke={j.trim} strokeWidth={0.9} strokeLinecap="round" fill="none" transform="translate(1.4 0)" opacity={0.9} />
      </g>
      <path d={body} fill="none" stroke={line} strokeWidth={1.8} />
      {/* Ворот — пухлый валик у шеи, чуть шире тела. */}
      <path d={fit.collar} stroke={line} strokeWidth={4.6} strokeLinecap="round" fill="none" />
      <path d={fit.collar} stroke={j.trim} strokeWidth={3} strokeLinecap="round" fill="none" />
      {fit.buttons.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          {item === 'raincoat' ? (
            <rect x={x - 1.8} y={y - 0.9} width={3.6} height={1.8} rx={0.9} fill={j.button} stroke={line} strokeWidth={0.7} />
          ) : (
            <circle cx={x} cy={y} r={1.35} fill={j.button} stroke={line} strokeWidth={0.7} />
          )}
        </g>
      ))}
    </g>
  );
}

// ── Ботинки ─────────────────────────────────────────────────────────────────────────────────────────

/** Как ботинок сидит на лапке: контур лапки, часть-ботинок, подошва и отворот (отрезок поперёк лапки). */
export interface BootFit {
  leg: string;
  zone: string;
  sole?: string;
  cuff: readonly [number, number, number, number];
}

const BOOTS: Record<string, { body: string; cuff: string; sole: string }> = {
  rubber: { body: '#ef4444', cuff: '#fca5a5', sole: '#991b1b' },
  sneakers: { body: '#38bdf8', cuff: '#ffffff', sole: '#ffffff' },
  fur: { body: '#c08457', cuff: '#ffffff', sole: '#7c4a2a' },
  snowboots: { body: '#5e75d4', cuff: '#e0f2fe', sole: '#3d488b' },
  sandals: { body: '#fb916e', cuff: '#ffb165', sole: '#9a523a' },
};

/** Ботинок на одной лапке; far — дальняя лапка (темнее, как шёрстка дальних ног). */
export function BootOn({ item, fit, line = INK, far = false }: { item: ItemId; fit: BootFit; line?: string; far?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const b = BOOTS[item];
  if (!b) return null;
  const clip = `boot-${uid}`;
  const shade = (c: string) => (far ? mix(c, line, 0.22) : c);
  const [x1, y1, x2, y2] = fit.cuff;
  // Вниз по лапке от середины отворота: перпендикуляр к отрезку отворота.
  const len = Math.hypot(x2 - x1, y2 - y1);
  const along = [(x2 - x1) / len, (y2 - y1) / len];
  const down = [-along[1], along[0]];
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const at = (d: number, s: number) => [mx + down[0] * d + along[0] * s, my + down[1] * d + along[1] * s];
  const open = item === 'sandals';
  const winter = item === 'fur' || item === 'snowboots';
  const cuffPath = `M${x1} ${y1} L ${x2} ${y2}`;
  return (
    <g className="outfit outfit--boot">
      <clipPath id={clip}>
        <path d={fit.leg} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        {!open && <path d={fit.zone} fill={shade(b.body)} />}
        {fit.sole && <path d={fit.sole} fill={shade(b.sole)} />}
        {item === 'rubber' &&
          [
            [3.2, -1.6],
            [5.6, 1.4],
          ].map(([d, s]) => {
            const [x, y] = at(d, s);
            return <circle key={d} cx={x} cy={y} r={0.95} fill="#fff" opacity={far ? 0.6 : 0.9} />;
          })}
        {item === 'sneakers' &&
          [2.6, 4.6].map((d) => {
            const [ax, ay] = at(d, -len * 0.28);
            const [bx, by] = at(d + 0.9, len * 0.28);
            return <path key={d} d={`M${ax} ${ay} L ${bx} ${by}`} stroke="#fff" strokeWidth={0.9} strokeLinecap="round" opacity={far ? 0.6 : 1} />;
          })}
        {open && [3.7, 6].map((d) => {
          const [ax, ay] = at(d, -len);
          const [bx, by] = at(d + 0.8, len);
          const strap = `M${ax} ${ay} L${bx} ${by}`;
          return <g key={d}><path d={strap} stroke={line} strokeWidth={2.7} /><path d={strap} stroke={shade(b.cuff)} strokeWidth={1.8} /></g>;
        })}
        {!open && (() => {
          const [ax, ay] = at(1.5, -len * 0.3);
          const [bx, by] = at(7.5, -len * 0.32);
          return <path d={`M${ax} ${ay} L ${bx} ${by}`} stroke="#fff" strokeWidth={1.1} strokeLinecap="round" opacity={far ? 0.25 : 0.5} />;
        })()}
      </g>
      <path d={fit.leg} fill="none" stroke={line} strokeWidth={1.5} clipPath={`url(#${clip})`} />
      {/* Отворот: валик поперёк лапки, чуть шире её; у меховых — пушистый. */}
      {!open && <path d={cuffPath} stroke={line} strokeWidth={winter ? 4.6 : 3.8} strokeLinecap="round" />}
      {!open && <path d={cuffPath} stroke={shade(b.cuff)} strokeWidth={winter ? 3.2 : 2.4} strokeLinecap="round" />}
      {winter && <path d={cuffPath} stroke={shade(b.cuff)} strokeWidth={4.2} strokeLinecap="round" strokeDasharray="0.1 2.1" />}
    </g>
  );
}

// ── Значки вещей (подарок, гардероб) ────────────────────────────────────────────────────────────────

/** Ботинок-значок: силуэт сапожка, носок вправо. */
const BOOT_ICON = 'M34 22 H 54 V 60 C 54 64 58 66 66 67 C 74 68 78 72 78 77 V 80 H 32 V 26 C 32 24 33 22 34 22 Z';
const JACKET_ICON =
  'M36 20 L 22 26 C 16 29 12 36 11 44 L 9 66 L 22 68 L 25 48 L 26 84 H 74 L 75 48 L 78 68 L 91 66 L 89 44 C 88 36 84 29 78 26 L 64 20 C 60 25 40 25 36 20 Z';

/** Шапки-значки: кепку сдвигаем влево (козырёк), веночек — крупнее и выше (он плоский). */
const HAT_ICON: Partial<Record<ItemId, string>> = { cap: 'translate(42 72) scale(3)', wreath: 'translate(50 64) scale(3.4)' };

/** Вещь отдельно, для кнопок: в квадрате viewBox 0..100. */
export function ItemArt({ id }: { id: ItemId }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { slot } = itemById(id);
  if (slot === 'hat') {
    return (
      <g transform={HAT_ICON[id] ?? 'translate(50 76) scale(3.1)'}>
        {(HATS[id] ?? (() => null))({ line: INK })}
      </g>
    );
  }
  if (slot === 'glasses') {
    return (
      <g transform="translate(50 52) scale(2.25) translate(-50 -50)">
        <Glasses
          item={id}
          eyes={[
            { cx: 40.5, cy: 50, rx: 4.6, ry: 5.4 },
            { cx: 59.5, cy: 50, rx: 4.6, ry: 5.4 },
          ]}
          temples={[
            [31, 47.5],
            [69, 47.5],
          ]}
        />
      </g>
    );
  }
  if (slot === 'boots') {
    if (id === 'sandals') {
      return (
        <g stroke={INK} strokeWidth={2.8} strokeLinejoin="round">
          {[[-4, -10], [14, 6]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M24 64 Q25 58 34 57 H55 Q71 57 71 65 V72 H24 Z" fill="#e2a56f" />
              <path d="M48 61 Q47 42 57 40 Q68 43 66 61 Z M32 61 Q28 47 35 46 Q42 47 42 61 Z" fill="#ffb165" />
            </g>
          ))}
        </g>
      );
    }
    const fit: BootFit = { leg: BOOT_ICON, zone: 'M0 0 H 100 V 100 H 0 Z', sole: 'M0 74 H 100 V 100 H 0 Z', cuff: [30, 27, 56, 27] };
    return (
      <g>
        <g transform="translate(-14 4) scale(0.92)">
          <BootOn item={id} fit={fit} far />
        </g>
        <g transform="translate(10 12) scale(0.92)">
          <BootOn item={id} fit={fit} />
        </g>
      </g>
    );
  }
  const j = JACKETS[id];
  const clip = `jacket-icon-${uid}`;
  return (
    <g>
      <clipPath id={clip}>
        <path d={JACKET_ICON} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <Cloth item={id} box={[8, 18, 92, 86]} line={INK} />
        <path d="M50 24 V 86" stroke={mix(j.body, INK, 0.35)} strokeWidth={2} />
      </g>
      <path d={JACKET_ICON} fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M36 20 C 40 30 60 30 64 20" stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />
      <path d="M36 20 C 40 30 60 30 64 20" stroke={j.trim} strokeWidth={5} strokeLinecap="round" fill="none" />
      {[42, 56, 70].map((y) =>
        id === 'raincoat' ? (
          <rect key={y} x={44} y={y - 2} width={12} height={4} rx={2} fill={j.button} stroke={INK} strokeWidth={1.6} />
        ) : (
          <circle key={y} cx={50} cy={y} r={3.2} fill={j.button} stroke={INK} strokeWidth={1.6} />
        ),
      )}
    </g>
  );
}
