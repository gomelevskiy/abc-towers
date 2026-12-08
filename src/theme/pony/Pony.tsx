import { useId, type ReactNode } from 'react';
import type { Stage } from '../../pet/pet';
import { hueOf, mix, tone } from './color';
import type { Outfit } from '../../pet/outfit';
import { BootOn, Glasses, HAT_AT, HatOn, JACKET_AT, JacketOn, type BootFit } from './Outfit';

export interface PonyColors {
  body: string;
  mane: string;
}

export const PONY_PINK: PonyColors = { body: '#fbcfe8', mane: '#a78bfa' };

/**
 * win — большие прыжки на победе (§3.3); sleepy — нет сердечек, зевает; laugh — смеётся и прыгает в домике;
 * eat — жуёт; no — сыта, мотает головой (§7).
 */
export type PonyMood = 'idle' | 'happy' | 'sad' | 'win' | 'sleepy' | 'laugh' | 'eat' | 'no';

/** Этап пони: яйцо рисует Egg, а пони — от жеребёнка до супер-волшебной. */
export type PonyStage = Exclude<Stage, 'egg'>;

interface Props {
  size: number;
  colors?: PonyColors;
  mood?: PonyMood;
  stage?: PonyStage;
  /** Надетая одежда (§7.3): рисуется внутри головы, туловища и лапок, поэтому повторяет их анимации. */
  outfit?: Outfit;
}

/** Мягкий сиренево-фиолетовый контур вместо чёрного — у всей фигуры один. */
const LINE = '#8d6aa8';
/** Тёмная краска глаза и рта — серо-сливовая. */
export const INK = '#3a2b42';
export const IRIS = { light: '#9a8c96', mid: '#5f5060', dark: '#33283a' };
const COAT = {
  light: '#ffffff',
  body: '#fdfcff',
  shade: '#ece3f7',
  far: '#e6dcf2',
  inner: '#f8bfd8',
};
const GOLD = {
  light: '#fff6cf',
  mid: '#f9dc8a',
  deep: '#e9b95a',
  line: '#c7954a',
};
export const STAR = '#fde047';
export const CHEEK = '#f9a8c9';
const NOSE = '#f2a5bf';

/** Пастельная радуга: из неё к цвету питомца добавляются две самые непохожие пряди. */
export const RAINBOW = ['#f9b4d6', '#c9b6fb', '#a8d8fa', '#fde38c', '#aeeccb', '#fcc9a2'];

/** Четырёхлучевая искорка с центром (x, y). */
export const sparkle = (x: number, y: number, r: number) =>
  `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;

/** Пятиконечная звёздочка с центром (x, y). */
export const star = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.48 : r;
    return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(2)} ${(y + rr * Math.sin(a)).toFixed(2)}`;
  }).join(' ') + ' Z';

export const hueGap = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};

/**
 * Четыре пастельных тона гривы: [цвет питомца, цвет гривы из палитры, две непохожие радужные пряди].
 * Цвет питомца — главная прядь, поэтому шесть пони различимы и при радужной гриве.
 */
function rainbow(colors: PonyColors): string[] {
  const main = tone(colors.body, 0.8, 0.88);
  const second = tone(colors.mane, 0.8, 0.82);
  const picked = [main, second];
  for (let n = 0; n < 2; n++) {
    let best = RAINBOW[0];
    let bestGap = -1;
    for (const c of RAINBOW) {
      const gap = Math.min(...picked.map((p) => hueGap(hueOf(p), hueOf(c))));
      if (gap > bestGap) {
        best = c;
        bestGap = gap;
      }
    }
    picked.push(best);
  }
  return picked;
}

/**
 * Форма с «живой» линией: под фигурой — её копия цвета обводки, сдвинутая вниз-вправо,
 * сверху — обводка. Снизу и сзади линия чуть толще.
 */
export function Inked({ d, fill, line = LINE, w = 1.7, className }: { d: string; fill: string; line?: string; w?: number; className?: string }) {
  return (
    <g className={className}>
      <path d={d} fill={line} transform="translate(0.45 0.7)" />
      <path d={d} fill={fill} stroke={line} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}

/** Прядь гривы/хвоста: пастельный перелив и белый блик вдоль локона. */
function Lock({ d, hi, grad }: { d: string; hi?: string; grad: string }) {
  return (
    <g>
      <Inked d={d} fill={`url(#${grad})`} w={1.5} />
      {hi && <path d={hi} stroke="#fff" strokeWidth={1.3} strokeLinecap="round" fill="none" opacity={0.75} />}
    </g>
  );
}

type LockDef = { d: string; hi?: string; tint: number };

// ── Тело ────────────────────────────────────────────────────────────────────────────────────────────

/** Округлое тело с шеей одним контуром: голова закроет верх шеи. */
const BODY =
  'M33 51.5 C 40 47.5 49 47.5 55 48.5 C 56.5 43 58.5 38 61.5 34 L 77 40 C 75.5 46 73 51.5 70.5 57 C 72.5 63 70.5 69.5 66 72.5 C 60 76 51 75.5 45 75.5 C 38 75.5 31 75.5 28 69.5 C 25.5 64 27 55 33 51.5 Z';
const BODY_SHADE = 'M20 66 C 36 74 56 76 78 62 V 90 H 20 Z';
const BODY_RIM = 'M30.5 58 C 34 52.5 41 50.5 49 50.5';

/** Ножка средней длины с золотым копытцем; верх прячется под телом. */
const legPath = (x: number) =>
  `M${x} 64 C ${x - 0.2} 73 ${x + 0.4} 80 ${x + 0.4} 85 L ${x + 0.2} 88.4 Q ${x + 3.7} 90.6 ${x + 7.2} 88.4 L ${x + 7} 85 C ${x + 7} 80 ${x + 7.6} 73 ${x + 7.8} 64 Z`;
const hoofPath = (x: number) => `M${x + 0.4} 84.6 Q ${x + 3.7} 83 ${x + 7} 84.6 L ${x + 7.2} 88.4 Q ${x + 3.7} 90.6 ${x + 0.2} 88.4 Z`;

function Leg({ x, grad, hoof, far = false, children }: { x: number; grad: string; hoof: string; far?: boolean; children?: ReactNode }) {
  return (
    <g className="pony__leg">
      <Inked d={legPath(x)} fill={far ? COAT.far : `url(#${grad})`} w={1.6} />
      <path d={hoofPath(x)} fill={far ? GOLD.deep : `url(#${hoof})`} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
      {children}
    </g>
  );
}

/** Ботинок на прямой ножке: от отворота над копытцем вниз, подошва — по низу копытца. */
const bootFit = (x: number): BootFit => ({
  leg: legPath(x),
  zone: `M${x - 3} 78.4 H ${x + 11} V 95 H ${x - 3} Z`,
  sole: `M${x - 3} 87.2 H ${x + 11} V 95 H ${x - 3} Z`,
  cuff: [x - 0.5, 78.4, x + 8.3, 78.4],
});

/** Передняя ножка согнута в колене и приподнята — бодрый шаг. */
const LIFT =
  'M58.5 62 C 60 69 63.5 73.5 67.5 75 C 70.5 76.2 72.4 78.6 72.2 81.6 L 71.9 84.6 Q 68.4 86.6 64.8 84.7 L 65.2 81.8 C 65.2 80.2 64.3 79.2 62.2 78.2 C 58 76.2 54.6 71 53.6 64 Z';
const LIFT_HOOF = 'M65.1 81.6 Q 68.6 80 72.2 81.6 L 71.9 84.6 Q 68.4 86.6 64.8 84.7 Z';

/** Ботинок на поднятой ножке: отворот поперёк голени над копытцем. */
const LIFT_BOOT: BootFit = {
  leg: LIFT,
  zone: 'M59 80.7 L 74 74.9 L 85 80 V 95 H 59 Z',
  sole: 'M60 84.6 L 76 83.6 V 95 H 60 Z',
  cuff: [62.6, 79.6, 70.6, 76.4],
};

function LiftedLeg({ grad, hoof, children }: { grad: string; hoof: string; children?: ReactNode }) {
  return (
    <g className="pony__leg pony__leg--lift">
      <Inked d={LIFT} fill={`url(#${grad})`} w={1.6} />
      <path d={LIFT_HOOF} fill={`url(#${hoof})`} stroke={LINE} strokeWidth={1.4} strokeLinejoin="round" />
      {children}
    </g>
  );
}

/** Хвост — пышный, большим завитком вниз; пряди радужные. */
const TAIL: Record<'full' | 'foal', LockDef[]> = {
  full: [
    {
      d: 'M31 54 C 25 44 13 42 7 50 C 1.5 58 3 70 7 79 C 10 86 18 89 22 84 C 24.5 80.5 21.5 76.5 18 78.5 C 15.5 74 14 66 16.5 60 C 19 55 25 55 30 60 Z',
      hi: 'M23 46.5 C 15 45.5 9 50 7.5 58',
      tint: 0,
    },
    {
      d: 'M30.5 59 C 25 54.5 18.5 57 17 63 C 15.5 70 18 76 22.5 79 C 23.5 74.5 21.5 71 22.5 67 C 23.5 63 27 62.5 31 64 Z',
      hi: 'M21.5 61 C 19 65 19 70 20.5 73',
      tint: 1,
    },
    { d: 'M32 54 C 28 47.5 21 45 15 46.5 C 20 48.5 24 51.5 26 57 Z', tint: 2 },
    {
      d: 'M9 64 C 6.5 70 7.5 77 12 82.5 C 13.5 84 16 84.5 17.5 83 C 12.5 79 10 72 11 64.5 Z',
      tint: 3,
    },
  ],
  foal: [
    {
      d: 'M31 55 C 25 48 16 48 12 55 C 8.5 61 10 69 14 74 C 17 77.5 22 77 22.5 73 C 22.8 70.5 20.5 69.5 19 71 C 17 67 17.5 62 20 59.5 C 23 57 27 58 30.5 61 Z',
      hi: 'M24 50.5 C 18 50.5 14 53.5 13 58',
      tint: 0,
    },
    {
      d: 'M31 59.5 C 27 57 22.5 58.5 21.5 62.5 C 20.5 66.5 22 70 24.5 72 C 25 68 24.5 65.5 26 64 C 27.5 62.5 29.5 62.5 31.5 63.5 Z',
      tint: 1,
    },
    {
      d: 'M14 60 C 12.5 64.5 13 69 15.5 72.5 C 16.5 73.5 18 73.5 18.5 72.5 C 16 69 15.5 65 16 60.5 Z',
      tint: 2,
    },
  ],
};

// ── Голова ──────────────────────────────────────────────────────────────────────────────────────────

/** Круглая голова и мордочка вправо-вниз — одним контуром (вид в три четверти). */
const HEAD =
  'M68 13 C 77 13 82 18 83.5 24 C 89 25 93.5 30 93 36.5 C 92.5 43 87 46.5 80.5 46 C 76 46 72 44.5 69 42 C 60 42 54.5 35 54.5 27.5 C 54.5 19.5 60.5 13 68 13 Z';
const HEAD_SHADE = 'M50 37 C 58 45 70 47.5 98 43 V 60 H 50 Z';
const HEAD_RIM = 'M57.5 23 C 59 18.5 62.5 15.5 67 15';
const EAR_NEAR = 'M58 19 C 55.5 13 56 6.5 58.8 2 C 64 4.5 67.2 9 67.8 14.5 Z';
const EAR_NEAR_IN = 'M59.4 15.6 C 58.4 11.6 58.6 8 59.8 5.2 C 62.8 7.2 64.7 10.2 65.2 13.6 Z';
const EAR_FAR = 'M73.5 15.5 C 74.5 10.5 77.2 6.6 80.8 4.6 C 82 9 81.6 13 79.6 17 Z';
const EAR_FAR_IN = 'M75.6 14.6 C 76.4 11.4 78 9 79.8 7.6 C 80.3 10.4 79.9 12.8 78.8 15.2 Z';

/**
 * Ближний глаз крупнее, дальний — уже (поворот головы в три четверти).
 * Мордочка (EYES, brows, OpenEye, ClosedEyes, Mouth) общая с дракончиком: он сдвигает её transform-ом под свою голову.
 */
export const EYES = [
  { cx: 66.5, cy: 28.5, rx: 4.7, ry: 5.8, lash: -1 },
  { cx: 79.6, cy: 26.8, rx: 2.9, ry: 4.7, lash: 1 },
];

/** Грива с ближней стороны: крупные локоны с затылка вниз по шее; верхний — цвет питомца. */
const MANE: Record<'full' | 'foal', LockDef[]> = {
  full: [
    {
      d: 'M60 15 C 49 15 42 23 43 33 C 43.5 39 41 43 37.5 43.5 C 35 43.8 34 41.5 35.5 40 C 32 41 32 46.5 37 47.5 C 44 49 49.5 44 50 37 C 50.5 31 54 26 61 24 Z',
      hi: 'M50 20 C 46.5 24 45.5 29 46 34',
      tint: 2,
    },
    {
      d: 'M62 22 C 53 25 49.5 33 51.5 41.5 C 53 48 52 53 48 55.5 C 45.5 57 43 55.5 44 53.5 C 41 55.5 43 60.5 48.5 60 C 56 59.5 60 53 59 46 C 58 40 59 34 64.5 29.5 Z',
      hi: 'M55.5 30 C 53.6 34 53.6 39 54.8 43.5',
      tint: 1,
    },
    {
      d: 'M63 32 C 58.5 38 58.5 45 61.5 50.5 C 63 53.5 63 56.5 60.8 58.5 C 66 59.5 68.5 55 67 50.5 C 65.5 46 65.5 40 68 35 Z',
      tint: 3,
    },
    {
      d: 'M68 12.5 C 57 7.5 45 11 42 20 C 40.5 25 37 27.5 33.5 26 C 31.5 25 31.8 22.5 33.8 22.2 C 30.5 21 28.5 25.5 31 28.5 C 35 33 45 32 48.5 25.5 C 51.5 20.5 58 18.5 67 20 Z',
      hi: 'M58 10.4 C 51 10.6 46 14 44.4 19.5',
      tint: 0,
    },
  ],
  foal: [
    {
      d: 'M61 20 C 54 23 51 30 52.5 37 C 53.5 41 52 44.5 48.5 45 C 46.5 45.2 45.6 43.4 46.8 42.4 C 44 43.4 44.6 47.6 48.6 48 C 55 48.6 59 44 59 39 C 59 34.5 60 31 64 28 Z',
      tint: 1,
    },
    {
      d: 'M67 12.5 C 58 9.5 50 13.5 48.5 21 C 47.5 26 44.5 28 41 27.5 C 39.2 27.2 39 25 40.6 24.6 C 37.6 24.4 36.8 28.6 39.6 30.4 C 44 33.2 52.5 31.5 54 26.5 C 55.2 22 59 19.5 66.5 20 Z',
      hi: 'M58 11.2 C 53.5 11.8 50.5 14.6 49.8 18.5',
      tint: 0,
    },
  ],
};
/** Дальняя сторона гривы — видна за шеей, под подбородком. */
const MANE_FAR: LockDef[] = [
  {
    d: 'M72 42 C 77 46 79 52 77.5 57 C 76.8 59.5 78 61.5 80.5 62 C 76.5 65 72 62.5 72.5 57.5 C 73 53 71.5 49 68.5 46 Z',
    tint: 1,
  },
  {
    d: 'M75 41 C 80.5 44 83 49.5 81.5 55 C 81 57.5 82 59.5 84 60 C 80.5 63 77 60.5 77.8 56 C 78.5 51 77 47 73.5 44 Z',
    tint: 3,
  },
];
/** Чёлка на лбу: локоны между ушами завитком к глазу. */
const FORELOCK: Record<'full' | 'foal', LockDef[]> = {
  full: [
    {
      d: 'M59.5 15 C 60.5 10.5 65.5 9 69 11 C 66 13.5 64.6 18 65.2 23.5 C 62.2 21.8 59.8 18.6 59.5 15 Z',
      tint: 1,
    },
    {
      d: 'M62 13 C 66 7 76 6.5 81.5 11 C 85.5 14.5 85.2 21 81.6 23.8 C 79.4 25.4 77 23.6 78.2 22 C 79.4 20.4 79.2 18 77 17 C 73.4 15.6 69 16.6 65.5 20 Z',
      hi: 'M68 9.4 C 72 8.2 77 9 80.4 12',
      tint: 0,
    },
  ],
  foal: [
    {
      d: 'M62 13.5 C 65.5 8.5 74 8 79 11.5 C 82.8 14.2 82.6 19.6 79.6 21.8 C 77.6 23.2 75.6 21.6 76.8 20.2 C 77.8 19 77.4 17.4 75.6 16.8 C 72 15.8 68.2 16.8 65 20 Z',
      hi: 'M67.6 10.8 C 71 10 74.6 10.4 77.4 12.4',
      tint: 0,
    },
  ],
};

/** Мягкие крылышки за спиной: перья-гребешки, два слоя. */
const WING =
  'M52 54 C 50.5 46 46 39 38.5 34 C 35 32 31.5 34 33.5 37.5 C 29.5 37.5 28 42 31.5 44 C 28 45 28 49.5 32 50.5 C 30.5 53.5 33.5 56.5 37.5 55.5 C 42 58 48 58 52 54 Z';
const WING_IN =
  'M51 53.5 C 49.5 47.5 46 43 40.5 40.5 C 37.5 39.5 36 42 38 43.8 C 35 45 35.5 48.5 39 48.8 C 38 51.5 41 53.5 44 52.8 C 46.5 55 49.5 55 51 53.5 Z';

/** Бровки меняются с настроением: подняты — радость, домиком — грусть, сведены — «нет». */
export function brows(mood: PonyMood): string {
  switch (mood) {
    case 'happy':
    case 'win':
    case 'laugh':
    case 'eat':
      return 'M62.2 19.2 Q 65.5 17 69 18.2 M77.6 18.4 Q 80 17 82 18.4';
    case 'sad':
      return 'M62 19.8 Q 66 19.2 69.4 21.8 M77.4 21.6 Q 79.6 19.6 82 19.6';
    case 'no':
      return 'M62 20 Q 66 20.2 69.6 22 M77.2 21.6 Q 79.6 20 82.2 20.4';
    case 'sleepy':
      return 'M62.2 22 Q 65.8 21.2 69.2 22 M77.6 21.4 Q 79.8 20.8 82 21.4';
    default:
      return 'M62.2 20.2 Q 65.6 18.2 69 19.4 M77.6 19.6 Q 80 18.4 82 19.6';
  }
}

/** Насколько опущено верхнее веко (0 — открыт, 1 — закрыт). */
export const LID: Record<PonyMood, number> = {
  idle: 0.04,
  happy: 0,
  win: 0,
  sad: 0.3,
  sleepy: 1,
  laugh: 1,
  eat: 1,
  no: 1,
};

type EyeDef = (typeof EYES)[number];

/** Глаза для очков: у малыша они крупнее (k). Общие с дракончиком — он сдвигает мордочку transform-ом. */
export const eyeSpots = (k: number) => EYES.map(({ cx, cy, rx, ry }) => ({ cx, cy, rx: rx * k, ry: ry * k }));

/** Открытый глаз: тёмно-серая радужка, большой зрачок, два блика, толстое веко и ресницы наружу. lidFill — цвет века (шёрстка/чешуя). */
export function OpenEye({
  e,
  ids,
  lid,
  look,
  k,
  lidFill = COAT.body,
  lashes = true,
}: {
  e: EyeDef;
  ids: { iris: string; clip: string };
  lid: number;
  look: number;
  k: number;
  lidFill?: string;
  /** У дракончика ресниц нет. */
  lashes?: boolean;
}) {
  const { cx, cy } = e;
  const rx = e.rx * k;
  const ry = e.ry * k;
  const ix = cx + rx * 0.12;
  const iy = cy + ry * 0.08 + look;
  const lidY = cy - ry * 1.05 + ry * 2.1 * lid;
  const s = e.lash;
  // Ресницы растут от внешнего уголка: у ближнего глаза — влево-вверх, у дальнего — вправо-вверх.
  const ox = s < 0 ? cx - rx * 0.92 : cx + rx * 0.92;
  const lashPath =
    s < 0
      ? `M${ox} ${cy - ry * 0.35} q -1.9 -0.2 -3 -1.9 M${cx - rx * 0.62} ${cy - ry * 0.78} q -1.4 -1 -1.8 -3`
      : `M${ox} ${cy - ry * 0.4} q 1.4 -0.4 2.2 -2.2`;
  return (
    <g>
      <clipPath id={ids.clip}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${ids.clip})`}>
        <ellipse cx={ix} cy={iy} rx={rx * 0.86} ry={ry * 0.86} fill={`url(#${ids.iris})`} />
        <ellipse cx={ix + rx * 0.04} cy={iy + ry * 0.04} rx={rx * 0.46} ry={ry * 0.5} fill={INK} />
        <circle cx={ix - rx * 0.28} cy={iy - ry * 0.32} r={rx * 0.34} fill="#fff" />
        <circle cx={ix + rx * 0.32} cy={iy + ry * 0.36} r={rx * 0.15} fill="#fff" />
        {lid > 0 && <ellipse cx={cx} cy={lidY - ry * 1.6} rx={rx * 1.6} ry={ry * 1.6} fill={lidFill} stroke={INK} strokeWidth={1.2} />}
      </g>
      <path
        d={`M${cx - rx * 1.02} ${cy - ry * 0.05} C ${cx - rx * 0.95} ${cy - ry * 1.12} ${cx + rx * 0.95} ${cy - ry * 1.12} ${cx + rx * 1.02} ${cy - ry * 0.05}`}
        stroke={INK}
        strokeWidth={1.9}
        strokeLinecap="round"
        fill="none"
      />
      {lashes && <path d={lashPath} stroke={INK} strokeWidth={1.3} strokeLinecap="round" fill="none" />}
    </g>
  );
}

/** Закрытые глаза: дуги вниз с ресницами — спит; дуги вверх — смеётся, жуёт, жмурится. */
export function ClosedEyes({ happy, k, lashes = true }: { happy: boolean; k: number; lashes?: boolean }) {
  const d = EYES.map(({ cx, cy, rx, lash }) => {
    const w = rx * k * 0.95;
    const arc = happy
      ? `M${cx - w} ${cy + 1.5} Q ${cx} ${cy - 4} ${cx + w} ${cy + 1.5}`
      : `M${cx - w} ${cy} Q ${cx} ${cy + 4.5} ${cx + w} ${cy}`;
    const ex = lash < 0 ? cx - w : cx + w;
    const ey = happy ? cy + 1.5 : cy;
    const l = lash < 0 ? `M${ex} ${ey} l -2.2 ${happy ? -1 : 1.2}` : `M${ex} ${ey} l 1.8 ${happy ? -1 : 1.2}`;
    return lashes ? `${arc} ${l}` : arc;
  }).join(' ');
  return <path d={d} stroke={INK} strokeWidth={1.8} strokeLinecap="round" fill="none" />;
}

export function Mouth({ mood }: { mood: PonyMood }) {
  switch (mood) {
    case 'happy':
    case 'win':
      return (
        <g>
          <path d="M79 39.6 Q 84 42.2 89 38.8 Q 88.2 45.2 84 45.2 Q 79.6 45.2 79 39.6 Z" fill={INK} />
          <path d="M80.8 43 Q 84 41.6 87.2 42.6 Q 86.2 45.2 84 45.2 Q 81.6 45.2 80.8 43 Z" fill="#fb7185" />
        </g>
      );
    case 'laugh':
      return (
        <g>
          <path d="M78 38.6 Q 84 41.8 90 37.6 Q 89.4 46.6 84 46.6 Q 78.6 46.6 78 38.6 Z" fill={INK} />
          <path d="M80.2 43.4 Q 84 41.4 88 42.6 Q 87 46.6 84 46.6 Q 81.4 46.6 80.2 43.4 Z" fill="#fb7185" />
        </g>
      );
    case 'sad':
      return <path d="M80 43 Q 84 39.8 88 42.4" stroke={INK} strokeWidth={1.5} strokeLinecap="round" fill="none" />;
    case 'sleepy':
      return <ellipse className="pony__yawn" cx={84.5} cy={41.5} rx={2.4} ry={2.9} fill={INK} />;
    case 'eat':
      return <ellipse className="pony__chew" cx={84.5} cy={41.5} rx={2.6} ry={1.5} fill={INK} />;
    case 'no':
      return (
        <path d="M79.6 41.4 Q 81.6 40 83.6 41.4 Q 85.6 42.8 88.2 40.6" stroke={INK} strokeWidth={1.5} strokeLinecap="round" fill="none" />
      );
    default:
      return (
        <g>
          <path d="M79.4 40.2 Q 84 43.6 88.8 39.6" stroke={INK} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          <path d="M78.6 39 q 0 1.3 1.3 1.9" stroke={INK} strokeWidth={1.1} strokeLinecap="round" fill="none" />
        </g>
      );
  }
}

const NO_OUTFIT: Outfit = {};

export function Pony({ size, colors = PONY_PINK, mood = 'idle', stage = 'foal', outfit = NO_OUTFIT }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `pony-${name}-${uid}`;
  const tints = rainbow(colors);
  const level = ['foal', 'horn', 'wings', 'super'].indexOf(stage);
  const foal = level === 0;
  const kind = foal ? 'foal' : 'full';
  const lid = LID[mood];
  const closed = lid >= 1;
  const look = mood === 'sad' ? 1 : 0;
  const lift = mood === 'idle' || mood === 'happy' || mood === 'win' || mood === 'laugh';
  // Жеребёнок: тельце меньше, голова и глаза крупнее (§7).
  const k = foal ? 1.08 : 1;
  const figure = foal ? 'translate(50 90) scale(0.9) translate(-50 -90)' : 'translate(50 90) scale(0.9) translate(-50 -90)';
  const bodyFit = foal ? 'translate(48 89) scale(0.9 0.84) translate(-48 -89)' : undefined;
  // С рогом ножки длиннее: тело и голова приподняты над землёй.
  const raise = foal ? undefined : 'translate(0 -3)';
  const headFit = foal ? 'translate(70 52) scale(1.1) translate(-70 -44)' : 'translate(0 -3)';
  const grads = tints.map((_, i) => id(`mane${i}`));
  const lock = (l: LockDef, i: number) => <Lock key={i} d={l.d} hi={l.hi} grad={grads[l.tint]} />;
  const boot = (x: number, far = false) => outfit.boots && <BootOn item={outfit.boots} fit={bootFit(x)} line={LINE} far={far} />;

  return (
    <g transform={`scale(${size / 100})`}>
      <defs>
        <radialGradient id={id('coat')} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor={COAT.light} />
          <stop offset="0.7" stopColor={COAT.body} />
          <stop offset="1" stopColor={COAT.shade} />
        </radialGradient>
        <linearGradient id={id('leg')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={COAT.light} />
          <stop offset="0.55" stopColor={COAT.body} />
          <stop offset="1" stopColor={COAT.shade} />
        </linearGradient>
        <linearGradient id={id('hoof')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={GOLD.light} />
          <stop offset="0.5" stopColor={GOLD.mid} />
          <stop offset="1" stopColor={GOLD.deep} />
        </linearGradient>
        {tints.map((c, i) => (
          <linearGradient key={i} id={grads[i]} x1="0.2" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor={mix(c, '#ffffff', 0.45)} />
            <stop offset="0.55" stopColor={c} />
            <stop offset="1" stopColor={mix(c, LINE, 0.18)} />
          </linearGradient>
        ))}
        <radialGradient id={id('iris')} cx="0.5" cy="0.8" r="0.8">
          <stop offset="0" stopColor={IRIS.light} />
          <stop offset="0.5" stopColor={IRIS.mid} />
          <stop offset="1" stopColor={IRIS.dark} />
        </radialGradient>
        <linearGradient id={id('horn')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={GOLD.light} />
          <stop offset="0.5" stopColor={GOLD.mid} />
          <stop offset="1" stopColor={GOLD.deep} />
        </linearGradient>
        <linearGradient id={id('wing')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={mix(tints[0], '#ffffff', 0.35)} />
        </linearGradient>
        <radialGradient id={id('glow')}>
          <stop offset="0.25" stopColor="#fff7c2" stopOpacity={1} />
          <stop offset="0.65" stopColor="#fde68a" stopOpacity={0.45} />
          <stop offset="1" stopColor="#fde68a" stopOpacity={0} />
        </radialGradient>
        <clipPath id={id('bodyClip')}>
          <path d={BODY} />
        </clipPath>
        <clipPath id={id('headClip')}>
          <path d={HEAD} />
        </clipPath>
      </defs>
      <ellipse className="pony__shadow" cx={48} cy={90} rx={foal ? 24 : 29} ry={3.4} fill="#3b1f47" opacity={0.14} />
      <g className={`pony pony--${mood}`}>
        {/* Супер-волшебная: сияние вокруг. */}
        {level >= 3 && (
          <g className="pony__glow">
            <circle cx={52} cy={46} r={48} fill={`url(#${id('glow')})`} />
          </g>
        )}
        <g transform={figure}>
          <g transform={bodyFit}>
            <g transform={raise}>
              <g className="pony__tail">
                {TAIL[kind].map(lock)}
                <path d={sparkle(11, 58, 1.6)} fill="#fff" />
                <path d={sparkle(14, 73, 1.2)} fill="#fff" />
                {level >= 3 &&
                  [
                    [6, 66, 3.2],
                    [19, 83, 2.6],
                  ].map(([x, y, r]) => (
                    <path
                      key={`${x}-${y}`}
                      className="pony__sparkle"
                      d={star(x, y, r)}
                      fill={STAR}
                      stroke={GOLD.line}
                      strokeWidth={0.8}
                      strokeLinejoin="round"
                    />
                  ))}
              </g>
            </g>
            <Leg x={41} grad={id('leg')} hoof={id('hoof')} far>
              {boot(41, true)}
            </Leg>
            <Leg x={55} grad={id('leg')} hoof={id('hoof')} far>
              {boot(55, true)}
            </Leg>
            <Leg x={30} grad={id('leg')} hoof={id('hoof')}>
              {boot(30)}
            </Leg>
            {lift ? (
              <LiftedLeg grad={id('leg')} hoof={id('hoof')}>
                {outfit.boots && <BootOn item={outfit.boots} fit={LIFT_BOOT} line={LINE} />}
              </LiftedLeg>
            ) : (
              <Leg x={61} grad={id('leg')} hoof={id('hoof')}>
                {boot(61)}
              </Leg>
            )}
            <g transform={raise}>
              {!foal && <g className="pony__mane">{MANE_FAR.map(lock)}</g>}
              <g className="pony__torso">
                <Inked d={BODY} fill={`url(#${id('coat')})`} w={1.8} />
                <g clipPath={`url(#${id('bodyClip')})`}>
                  <path d={BODY_SHADE} fill={COAT.shade} opacity={0.9} />
                  <path d={BODY_RIM} stroke="#fff" strokeWidth={2.2} strokeLinecap="round" fill="none" />
                </g>
                <path d={BODY} fill="none" stroke={LINE} strokeWidth={1.8} />
                {outfit.jacket && <JacketOn item={outfit.jacket} fit={JACKET_AT.pony} clip={id('bodyClip')} body={BODY} line={LINE} />}
              </g>
            </g>
          </g>
          <g transform={headFit}>
            <g className="pony__head">
              <g className="pony__mane">
                {MANE[kind].map(lock)}
                <path d={sparkle(48.5, 40, 1.3)} fill="#fff" />
                {level >= 3 &&
                  [
                    [40, 30, 3.2],
                    [58, 47, 2.8],
                    [51, 17, 2.8],
                  ].map(([x, y, r]) => (
                    <path
                      key={`${x}-${y}`}
                      className="pony__sparkle"
                      d={star(x, y, r)}
                      fill={STAR}
                      stroke={GOLD.line}
                      strokeWidth={0.8}
                      strokeLinejoin="round"
                    />
                  ))}
              </g>
              <g className="pony__ear pony__ear--far">
                <Inked d={EAR_FAR} fill={COAT.far} w={1.5} />
                <path d={EAR_FAR_IN} fill={COAT.inner} />
              </g>
              <Inked d={HEAD} fill={`url(#${id('coat')})`} w={1.8} />
              <g clipPath={`url(#${id('headClip')})`}>
                <path d={HEAD_SHADE} fill={COAT.shade} opacity={0.75} />
                <path d={HEAD_RIM} stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" />
              </g>
              <path d={HEAD} fill="none" stroke={LINE} strokeWidth={1.8} />
              <g className="pony__ear">
                <Inked d={EAR_NEAR} fill={COAT.body} w={1.5} />
                <path d={EAR_NEAR_IN} fill={COAT.inner} />
              </g>
              {FORELOCK[kind].map(lock)}
              {/* Шапка над чёлкой; рог рисуется поверх. С рогом шапка сдвинута на затылок, чтобы рог её не закрывал;
                  веночек — кольцо, рог проходит сквозь него, поэтому он остаётся посередине макушки. */}
              {outfit.hat && <HatOn item={outfit.hat} fit={HAT_AT.pony[foal || outfit.hat === 'wreath' ? 'foal' : 'grown']} line={LINE} badge={level >= 3} />}
              {/* Витой пастельно-золотой рог со свечением на кончике. */}
              {level >= 1 && (
                <g>
                  <circle cx={76.6} cy={-5} r={5.5} fill={`url(#${id('glow')})`} />
                  <Inked
                    d="M66.4 14.6 C 69 8.5 72.4 1.5 76.8 -5.6 C 77.6 1.5 77.4 8.5 76.2 15.4 Q 71 16.9 66.4 14.6 Z"
                    fill={`url(#${id('horn')})`}
                    line={GOLD.line}
                    w={1.3}
                  />
                  <path
                    d="M67.8 11.2 Q 72 12.4 76.7 10.2 M70 6 Q 73.4 7 77.1 4.8 M72.8 1 Q 75 1.6 77.1 0"
                    stroke={GOLD.line}
                    strokeWidth={1}
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path d="M69.6 12.4 L 74.2 1.6" stroke="#fff" strokeWidth={1.1} strokeLinecap="round" opacity={0.9} />
                </g>
              )}
              {/* Супер-волшебная: маленькая диадема у основания рога; в шапке вместо неё — звезда-брошь на шапке. */}
              {level >= 3 && !outfit.hat && (
                <g>
                  <Inked
                    d="M63.5 15 L 62.6 9.6 L 66.4 11.8 L 69.8 6.6 L 73 11.6 L 77 9.6 L 76.4 15 Q 70 17 63.5 15 Z"
                    fill={GOLD.mid}
                    line={GOLD.line}
                    w={1.1}
                  />
                  <circle cx={69.8} cy={12.6} r={1.2} fill="#f472b6" />
                  <circle cx={65.6} cy={13.4} r={0.9} fill="#38bdf8" />
                  <circle cx={74.2} cy={13.2} r={0.9} fill="#4ade80" />
                </g>
              )}
              <path d={brows(mood)} stroke={LINE} strokeWidth={1.4} strokeLinecap="round" fill="none" />
              {closed ? (
                <ClosedEyes happy={mood !== 'sleepy'} k={k} />
              ) : (
                <g className="pony__eyes">
                  {EYES.map((e, i) => (
                    <OpenEye key={i} e={e} ids={{ iris: id('iris'), clip: id(`eye${i}`) }} lid={lid} look={look} k={k} />
                  ))}
                </g>
              )}
              {outfit.glasses && <Glasses item={outfit.glasses} eyes={eyeSpots(k)} temples={[[57.4, 25.4]]} line={LINE} />}
              {/* Румянец, маленький розовый носик, улыбка. */}
              <ellipse cx={67.5} cy={37} rx={3.8} ry={2.3} fill={CHEEK} opacity={0.55} />
              <ellipse cx={89.6} cy={32.6} rx={1.9} ry={1.3} fill={NOSE} />
              <ellipse cx={86} cy={29} rx={2} ry={1.1} fill="#fff" opacity={0.8} />
              <Mouth mood={mood} />
              {mood === 'eat' && <circle cx={72} cy={39.5} r={3.6} fill="#fda4af" opacity={0.55} />}
              {mood === 'sad' && (
                <path
                  className="pony__tear"
                  d="M63.5 36 Q 61 40.5 63.5 42.2 Q 66 40.5 63.5 36 Z"
                  fill="#7dd3fc"
                  stroke="#38bdf8"
                  strokeWidth={0.7}
                />
              )}
            </g>
          </g>
          {/* Крылышки за спиной — поверх гривы, чтобы их было видно и в маленьком размере. */}
          {level >= 2 && (
            <g transform="translate(-4 -4)">
              <g className="pony__wing">
                <Inked d={WING} fill={`url(#${id('wing')})`} w={1.5} />
                <path d={WING_IN} fill={mix(tints[1], '#ffffff', 0.4)} stroke={LINE} strokeWidth={1} strokeLinejoin="round" opacity={0.9} />
                <path d="M36 37 C 41 38.5 45 41.5 48 46" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" fill="none" />
              </g>
            </g>
          )}
        </g>
      </g>
    </g>
  );
}
