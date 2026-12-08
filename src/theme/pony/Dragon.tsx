import { useId, type ReactNode } from 'react';
import type { Outfit } from '../../pet/outfit';
import { BootOn, Glasses, HAT_AT, HatOn, JACKET_AT, JacketOn, type BootFit } from './Outfit';
import { mix } from './color';
import { dragonColors } from './dragonColors';
import {
  CHEEK,
  ClosedEyes,
  EYES,
  INK,
  IRIS,
  Inked,
  LID,
  Mouth,
  OpenEye,
  PONY_PINK,
  eyeSpots,
  STAR,
  brows,
  sparkle,
  star,
  type PonyColors,
  type PonyMood,
  type PonyStage,
} from './Pony';

/**
 * Дракончик — второй герой (§7.2), по референсу docs/art/dragon-ref.jpg: пухлый, в три четверти вправо,
 * кремовое брюшко в полоску, персиковые рожки, гребешки, ушки-плавнички, хвост завитком вверх.
 * Пропсы и CSS-классы анимаций — как у Pony: этапы и 8 настроений работают одинаково.
 */
interface Props {
  size: number;
  colors?: PonyColors;
  mood?: PonyMood;
  stage?: PonyStage;
  /** Надетая одежда (§7.3) — как у Pony, внутри групп спрайта. */
  outfit?: Outfit;
}

/** Гребешок: скруглённый треугольник с основанием в (x, y), растёт под углом a (градусы), кончик отклонён назад. */
const spike = (x: number, y: number, a: number, len: number, w: number, lean = 0.25) => {
  const r = (a * Math.PI) / 180;
  const n = [Math.cos(r), Math.sin(r)];
  const t = [-n[1], n[0]];
  const b1 = [x - (t[0] * w) / 2, y - (t[1] * w) / 2];
  const b2 = [x + (t[0] * w) / 2, y + (t[1] * w) / 2];
  const tip = [x + n[0] * len + t[0] * w * lean, y + n[1] * len + t[1] * w * lean];
  const c1 = [b1[0] + n[0] * len * 0.75, b1[1] + n[1] * len * 0.75];
  const c2 = [b2[0] + n[0] * len * 0.55, b2[1] + n[1] * len * 0.55];
  const f = (p: number[]) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  return `M${f(b1)} Q ${f(c1)} ${f(tip)} Q ${f(c2)} ${f(b2)} Z`;
};

/** Полоски брюшка: лучи из центра изгиба полосы, обрезаются по самой полосе. */
const rays = (cx: number, cy: number, from: number, to: number, step: number, r0: number, r1: number) => {
  let d = '';
  for (let a = from; a <= to; a += step) {
    const r = (a * Math.PI) / 180;
    d += `M${(cx + Math.cos(r) * r0).toFixed(2)} ${(cy + Math.sin(r) * r0).toFixed(2)} L${(cx + Math.cos(r) * r1).toFixed(2)} ${(cy + Math.sin(r) * r1).toFixed(2)} `;
  }
  return d;
};

// ── Тело ────────────────────────────────────────────────────────────────────────────────────────────

/** Круглое тело с шеей одним контуром: голова закроет верх шеи. */
const BODY =
  'M35 52.5 C 42 49 50 48.5 55 46.5 L 58 38 L 74 42 C 76.5 47 78.5 53 78 59 C 77.5 66 73 72.5 64.5 75 C 56 77 45 77 38 75.5 C 31 74 27.5 68.5 28 62.5 C 28.4 57.5 31 54.5 35 52.5 Z';
const BODY_SHADE = 'M20 68 C 38 76 58 78 82 60 V 90 H 20 Z';
const BODY_RIM = 'M30.5 59 C 32.5 54.5 38 52 45 51';
/** Округлое бедро задней лапки — как на референсе. */
const HAUNCH = 'M43.6 75.6 C 45.2 68.5 41.6 62.6 35.4 61.6';
/** Кремовая полоса от горла по груди и под животом. */
const BELLY =
  'M64 40 C 71 42 76 47 77.5 55 C 79 64 73 72 64 75.2 C 55 77.5 45 77.2 38.5 75.8 L 39 72.5 C 47 73 56 71 62 65 C 67 59.5 68.5 51 66 43 Z';
const BELLY_STRIPES = rays(56, 56, -58, 112, 17, 6, 30);

/** Хвост толстый у основания, кончик завитком вверх. */
const TAIL =
  'M31 56 C 25 59 20.5 62 17.5 61 C 15 60 14 55.5 14.5 50 C 11 52.5 8.8 58 9.6 63.5 C 10.5 70 16.5 73.5 24 72.5 C 28.5 72 31.5 70.5 34 68 Z';
const TAIL_BELLY =
  'M8 62 C 9 69 16 74 24 73.2 C 29 72.6 32 71 35 68 L 33 65 C 29.5 67.5 24.5 69 19.5 68.6 C 14.5 68.2 11 65.5 9.5 61 Z';
const TAIL_STRIPES = rays(21, 61, 55, 175, 24, 3, 16);
const TAIL_RIM = 'M12.5 55.5 C 11.8 59 12 62.5 13.5 65';

/** Гребешки по хвосту и спине: [x, y, угол, длина, ширина]. Основания прячутся под телом. */
const BACK_SPIKES: [number, number, number, number, number][] = [
  [17.4, 58.6, -125, 3.2, 3.6],
  [21.6, 60.6, -100, 3.4, 3.8],
  [25.8, 58.8, -100, 3.8, 4.2],
  [30.2, 56.4, -105, 4.2, 4.6],
  [35.2, 52.8, -105, 4.4, 4.8],
  [40.6, 50.6, -100, 4.4, 4.8],
  [46, 49.4, -100, 4.2, 4.6],
  [55.6, 44.6, -150, 3.8, 4.4],
  [57, 40.2, -160, 3.8, 4.4],
];
/** Белые пятнышки-блики на спине и хвосте, как на референсе. */
const SPOTS: [number, number, number, number][] = [
  [40, 55.6, 1.7, 1.05],
  [45.6, 53.8, 1.2, 0.8],
  [35.2, 58.4, 1.05, 0.7],
  [22.5, 64.2, 1.1, 0.7],
  [18.6, 64, 0.8, 0.55],
];

/** Толстая лапка с пальчиками; верх прячется под телом. */
const legPath = (x: number, w: number) =>
  `M${x} 62 C ${x - 0.6} 71 ${x - 0.4} 80 ${x} 85.5 C ${x} 88 ${x + 1.5} 89.2 ${x + 4} 89.2 L ${x + w - 1.5} 89.2 C ${x + w + 1.2} 89.2 ${x + w + 1.4} 86.5 ${x + w} 85 C ${x + w + 0.2} 78 ${x + w + 0.5} 70 ${x + w + 0.8} 62 Z`;
const toes = (x: number, w: number) => `M${x + w * 0.38} 89 q 0.3 -1.5 0 -2.5 M${x + w * 0.66} 89 q 0.3 -1.5 0 -2.5`;

function Leg({ x, w, fill, line, children }: { x: number; w: number; fill: string; line: string; children?: ReactNode }) {
  return (
    <g className="pony__leg">
      <Inked d={legPath(x, w)} fill={fill} line={line} w={1.6} />
      <path d={toes(x, w)} stroke={line} strokeWidth={1.1} strokeLinecap="round" fill="none" />
      {children}
    </g>
  );
}

/** Ботинок на толстой лапке: отворот над пальчиками, подошва снизу (пальчики прячутся в ботинке). */
const bootFit = (x: number, w: number): BootFit => ({
  leg: legPath(x, w),
  zone: `M${x - 3} 79.4 H ${x + w + 3} V 95 H ${x - 3} Z`,
  sole: `M${x - 3} 87.6 H ${x + w + 3} V 95 H ${x - 3} Z`,
  cuff: [x - 0.6, 79.4, x + w + 1.2, 79.4],
});

/** Дальняя передняя лапка поднята и согнута — бодрый шаг, как на референсе. */
const LIFT =
  'M68 60 C 74 60.5 79.5 63.5 80.5 68.5 C 81.2 72 79.6 75.5 79.2 78 C 79 80.6 76.6 81.8 74.2 81 C 72.4 80.4 72.4 78.4 73.2 76.6 C 74.2 74 74.2 71.5 72 69.8 C 69.8 68 67 66.5 65 64.5 Z';
const LIFT_TOES = 'M75.4 81.2 q 0.9 -1.1 0.7 -2.3 M77.8 80.6 q 0.7 -1.1 0.3 -2.3';
const LIFT_BOOT: BootFit = {
  leg: LIFT,
  zone: 'M70 75.6 L 84 73.6 V 95 H 70 Z',
  sole: 'M70 80.2 L 84 77.8 V 95 H 70 Z',
  cuff: [72.4, 75.4, 81.6, 73.9],
};

// ── Крылья ──────────────────────────────────────────────────────────────────────────────────────────

/** Ближнее крыло-перепонка: косточка сверху, край тремя фестонами. */
const WING =
  'M56 47 C 53.5 39.5 49.5 32.5 44.5 27.5 C 37 27.5 28.5 32 22.5 38.5 C 27.2 38.4 30.4 40.4 31.5 43.5 C 34.5 41.4 38.6 42.4 40 45.6 C 43 43.9 47 45.3 48 48.6 C 51 47.8 53.6 48.6 55 50.5 Z';
const WING_IN =
  'M53.6 47.4 C 51.4 41.6 48.4 36 44.6 31.6 C 38.6 32.2 32.4 35.2 27.6 39.2 C 29.6 40.2 31 41.6 31.5 43.5 C 34.5 41.4 38.6 42.4 40 45.6 C 43 43.9 47 45.3 48 48.6 C 50.4 48 52.4 48.4 53.6 49.4 Z';
const WING_RIBS = 'M44.5 28.5 Q 36 34 31.6 43.4 M44.5 28.5 Q 40.6 36.6 40 45.4 M44.5 28.5 Q 46.4 38.6 48 48.4';
const WING_HI = 'M53 41.5 C 50.8 36.4 48 32 44.6 29.2';
/** Дальнее крыло выглядывает из-за головы. */
const WING_FAR =
  'M60 42 C 58 35 55 29.5 50 25.5 C 47.6 27.5 46.8 30.5 47.6 33 C 45.4 33.8 44.8 36.6 46.2 38.6 C 49.6 38.4 52.8 40 54.5 42.5 Z';

// ── Голова ──────────────────────────────────────────────────────────────────────────────────────────

/** Круглая голова и короткая мордочка вправо — одним контуром. */
const HEAD =
  'M51.5 31 C 51.5 21 58.5 14.5 67 14.5 C 75 14.5 80.5 19 81.5 25.5 C 86.5 26.5 89.5 30.5 89 35.5 C 88.5 41.5 84 45.5 77 46.8 C 72 47.8 65 47.8 60 46 C 54.5 44 51.5 38.5 51.5 31 Z';
const HEAD_SHADE = 'M46 39 C 56 47.5 72 49.5 95 41.5 V 60 H 46 Z';
const HEAD_RIM = 'M54.5 25 C 56 19.5 60 16.5 65 16';
/** Ушко-плавничок слева и маленькое дальнее справа. */
const EAR_NEAR = 'M54 27 C 50 24.2 46 23.2 42.4 24.2 C 43.8 28.4 47.4 32 52.6 33.2 Z';
const EAR_NEAR_RIBS = 'M52.4 28.2 L 45.6 25.4 M52.6 31 L 47.4 28.4';
const EAR_FAR = 'M78 19.5 C 79.5 16.5 81.8 14.8 84.5 14.4 C 84.6 17.6 83.4 20.6 81 22.6 Z';
const HEAD_SPIKES: [number, number, number, number, number][] = [
  [65.2, 15.4, -95, 3.2, 3.6],
  [69.4, 15.2, -78, 2.8, 3.2],
];
/** Большие рожки полумесяцем назад; у малыша — пеньки. */
const HORNS = {
  near: 'M56.5 20.5 C 56 13.5 53.5 8.5 49 6 C 57 5.5 63 11 63.5 17.5 Z',
  far: 'M72 16 C 72.6 10.5 71.5 7 68.6 4 C 75.5 4 79 10 78.5 17 Z',
  ridges: 'M56 15.4 Q 59.2 13.8 62.4 13.6 M54 10.6 Q 56.6 9.2 59.4 9.4 M72.6 11.6 Q 75.3 11.6 78.2 12.4 M71.4 7.6 Q 73.6 7.4 76 8.4',
  hi: 'M52.4 8.4 C 55.4 10.8 57 14 57.8 17.6 M70.8 6 C 72.8 8.6 73.6 11.4 73.8 14.6',
};
const STUBS = {
  near: 'M57.5 19.5 C 57 16.5 57.6 14 59.4 12.8 C 61.6 13.6 63 15.8 63 18.5 Z',
  far: 'M72.5 16 C 72.6 13.6 73.6 11.8 75.2 11 C 77 12 77.8 14 77.6 16.6 Z',
  hi: 'M59 15.4 Q 59.2 14.2 59.9 13.6 M73.6 14 Q 73.8 12.8 74.6 12.2',
};

/** Бровки пони, кроме грусти: у дракончика без ресниц они читались сердито — внутренние концы подняты. */
const dragonBrows = (mood: PonyMood) =>
  mood === 'sad' ? 'M62 21.8 Q 65.6 19.8 69.4 19.2 M77.4 19.4 Q 79.8 19.8 82 21.6' : brows(mood);

/** Мордочка пони сдвигается под голову дракончика: глаза и бровки — FACE, рот — MOUTH. */
const FACE = 'translate(-2 3)';
const MOUTH = 'translate(-9.5 1.2)';

/** Разноцветные искорки вокруг супер-дракончика (не огонь). */
const MAGIC: [number, number, number, string][] = [
  [7, 36, 4.6, '#f472b6'],
  [18, 19, 3.8, '#a78bfa'],
  [36, 9, 4, '#38bdf8'],
  [92, 10, 4.4, '#facc15'],
  [96, 44, 3.8, '#4ade80'],
  [92, 70, 4, '#fb923c'],
  [5, 82, 3.6, '#38bdf8'],
];

const NO_OUTFIT: Outfit = {};

export function Dragon({ size, colors = PONY_PINK, mood = 'idle', stage = 'foal', outfit = NO_OUTFIT }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `dragon-${name}-${uid}`;
  const p = dragonColors(colors);
  const level = ['foal', 'horn', 'wings', 'super'].indexOf(stage);
  const foal = level === 0;
  const lid = LID[mood];
  const closed = lid >= 1;
  const look = mood === 'sad' ? 1 : 0;
  const lift = mood === 'idle' || mood === 'happy' || mood === 'win' || mood === 'laugh';
  // Малыш: тельце меньше, голова и глаза крупнее — как у жеребёнка.
  const k = foal ? 1.08 : 1;
  const figure = 'translate(50 90) scale(0.94) translate(-50 -90)';
  const bodyFit = foal ? 'translate(46 89) scale(0.88 0.82) translate(-46 -89)' : undefined;
  const headFit = foal ? 'translate(68 53) scale(1.12) translate(-68 -46)' : undefined;
  // Супер: крылья побольше.
  const wingFit = level >= 3 ? 'translate(55 48) scale(1.3) translate(-55 -48)' : undefined;
  const coat = `url(#${id('coat')})`;
  const leg = `url(#${id('leg')})`;
  const boot = (x: number, w: number, far = false) => outfit.boots && <BootOn item={outfit.boots} fit={bootFit(x, w)} line={p.line} far={far} />;
  const spikes = (list: [number, number, number, number, number][], s = 1) =>
    list.map(([x, y, a, len, w]) => <Inked key={`${x}-${y}`} d={spike(x, y, a, len * s, w * s)} fill={p.crest} line={p.line} w={1.3} />);

  return (
    <g transform={`scale(${size / 100})`}>
      <defs>
        <radialGradient id={id('coat')} cx="0.4" cy="0.28" r="0.85">
          <stop offset="0" stopColor={p.light} />
          <stop offset="0.6" stopColor={p.scale} />
          <stop offset="1" stopColor={p.shade} />
        </radialGradient>
        <linearGradient id={id('leg')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.scale} />
          <stop offset="1" stopColor={p.shade} />
        </linearGradient>
        <linearGradient id={id('belly')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(p.belly, '#ffffff', 0.3)} />
          <stop offset="1" stopColor={p.bellyShade} />
        </linearGradient>
        <linearGradient id={id('horn')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.hornLight} />
          <stop offset="0.55" stopColor={p.horn} />
          <stop offset="1" stopColor={p.hornDeep} />
        </linearGradient>
        <linearGradient id={id('wing')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(p.wing, '#ffffff', 0.35)} />
          <stop offset="1" stopColor={p.wing} />
        </linearGradient>
        <radialGradient id={id('iris')} cx="0.5" cy="0.8" r="0.8">
          <stop offset="0" stopColor={mix(IRIS.light, '#7aa6c2', 0.5)} />
          <stop offset="0.5" stopColor={mix(IRIS.mid, '#3f6f8f', 0.5)} />
          <stop offset="1" stopColor={IRIS.dark} />
        </radialGradient>
        <radialGradient id={id('glow')}>
          <stop offset="0.25" stopColor="#fff7c2" stopOpacity={1} />
          <stop offset="0.65" stopColor="#fde68a" stopOpacity={0.4} />
          <stop offset="1" stopColor="#fde68a" stopOpacity={0} />
        </radialGradient>
        <clipPath id={id('bodyClip')}>
          <path d={BODY} />
        </clipPath>
        <clipPath id={id('tailClip')}>
          <path d={TAIL} />
        </clipPath>
        <clipPath id={id('bellyClip')}>
          <path d={BELLY} />
        </clipPath>
        <clipPath id={id('headClip')}>
          <path d={HEAD} />
        </clipPath>
      </defs>
      <ellipse className="pony__shadow" cx={48} cy={90} rx={foal ? 26 : 31} ry={3.4} fill="#1f3b47" opacity={0.14} />
      <g className={`pony pony--${mood} hero--dragon`}>
        {level >= 3 && (
          <g className="pony__glow">
            <circle cx={52} cy={48} r={48} fill={`url(#${id('glow')})`} />
          </g>
        )}
        {level >= 3 &&
          MAGIC.map(([x, y, r, c]) => (
            <g key={`${x}-${y}`} className="pony__sparkle">
              <path d={sparkle(x, y, r)} fill={c} stroke={mix(c, INK, 0.35)} strokeWidth={0.5} strokeLinejoin="round" />
              <circle cx={x} cy={y} r={r * 0.22} fill="#fff" />
            </g>
          ))}
        <g transform={figure}>
          <g transform={bodyFit}>
            {level >= 2 && (
              <g transform={wingFit}>
                <g className="pony__wing">
                  <Inked d={WING_FAR} fill={p.far} line={p.line} w={1.4} />
                </g>
              </g>
            )}
            <g className="pony__tail">
              {spikes(BACK_SPIKES.slice(0, 4), foal ? 0.8 : 1)}
              <Inked d={TAIL} fill={coat} line={p.line} w={1.8} />
              <g clipPath={`url(#${id('tailClip')})`}>
                <path d={TAIL_BELLY} fill={`url(#${id('belly')})`} />
                <path d={TAIL_STRIPES} stroke={p.bellyLine} strokeWidth={0.9} strokeLinecap="round" opacity={0.8} />
                <path d={TAIL_BELLY} fill="none" stroke={p.bellyLine} strokeWidth={1} />
                <path d={TAIL_RIM} stroke="#fff" strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.7} />
              </g>
              <path d={TAIL} fill="none" stroke={p.line} strokeWidth={1.8} />
              {SPOTS.slice(3).map(([x, y, rx, ry]) => (
                <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={0.45} />
              ))}
            </g>
            <Leg x={41} w={9.5} fill={p.far} line={p.line}>
              {boot(41, 9.5, true)}
            </Leg>
            {lift ? (
              <g className="pony__leg pony__leg--lift">
                <Inked d={LIFT} fill={leg} line={p.line} w={1.6} />
                <path d={LIFT_TOES} stroke={p.line} strokeWidth={1.1} strokeLinecap="round" fill="none" />
                {outfit.boots && <BootOn item={outfit.boots} fit={LIFT_BOOT} line={p.line} />}
              </g>
            ) : (
              <Leg x={67} w={9.5} fill={p.far} line={p.line}>
                {boot(67, 9.5, true)}
              </Leg>
            )}
            <Leg x={29.5} w={10.5} fill={leg} line={p.line}>
              {boot(29.5, 10.5)}
            </Leg>
            <Leg x={58.5} w={10} fill={leg} line={p.line}>
              {boot(58.5, 10)}
            </Leg>
            <g className="pony__torso">
              {spikes(BACK_SPIKES.slice(4), foal ? 0.75 : 1)}
              <Inked d={BODY} fill={coat} line={p.line} w={1.8} />
              <g clipPath={`url(#${id('bodyClip')})`}>
                <path d={BODY_SHADE} fill={p.shade} opacity={0.55} />
                <g clipPath={`url(#${id('bellyClip')})`}>
                  <path d={BELLY} fill={`url(#${id('belly')})`} />
                  <path d={BELLY_STRIPES} stroke={p.bellyLine} strokeWidth={0.9} strokeLinecap="round" opacity={0.8} />
                </g>
                <path d={BELLY} fill="none" stroke={p.bellyLine} strokeWidth={1.1} />
                <path d={BODY_RIM} stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.75} />
                <path d={HAUNCH} stroke={p.line} strokeWidth={1.3} strokeLinecap="round" fill="none" opacity={0.55} />
              </g>
              <path d={BODY} fill="none" stroke={p.line} strokeWidth={1.8} />
              {outfit.jacket ? (
                <JacketOn item={outfit.jacket} fit={JACKET_AT.dragon} clip={id('bodyClip')} body={BODY} line={p.line} />
              ) : null}
              {!outfit.jacket && SPOTS.slice(0, 3).map(([x, y, rx, ry]) => (
                <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={0.45} />
              ))}
            </g>
            {/* Ближнее крыло лежит на спине; корень прячется под головой. */}
            {level >= 2 && (
              <g transform={wingFit}>
                <g className="pony__wing">
                  <Inked d={WING} fill={coat} line={p.line} w={1.6} />
                  <path d={WING_IN} fill={`url(#${id('wing')})`} />
                  <path d={WING_RIBS} stroke={p.line} strokeWidth={1.1} strokeLinecap="round" fill="none" opacity={0.75} />
                  <path d={WING_HI} stroke="#fff" strokeWidth={1.3} strokeLinecap="round" fill="none" opacity={0.8} />
                  <path d={WING} fill="none" stroke={p.line} strokeWidth={1.6} strokeLinejoin="round" />
                </g>
              </g>
            )}
          </g>
          <g transform={headFit}>
            <g className="pony__head">
              {spikes(HEAD_SPIKES, foal ? 0.8 : 1)}
              <g className="pony__ear pony__ear--far">
                <Inked d={EAR_FAR} fill={p.far} line={p.line} w={1.4} />
              </g>
              <g className="pony__ear">
                <Inked d={EAR_NEAR} fill={p.scale} line={p.line} w={1.5} />
                <path d={EAR_NEAR_RIBS} stroke={p.line} strokeWidth={1} strokeLinecap="round" fill="none" opacity={0.7} />
              </g>
              <Inked d={HEAD} fill={coat} line={p.line} w={1.8} />
              <g clipPath={`url(#${id('headClip')})`}>
                <path d={HEAD_SHADE} fill={p.shade} opacity={0.45} />
                <path d={HEAD_RIM} stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.8} />
              </g>
              <path d={HEAD} fill="none" stroke={p.line} strokeWidth={1.8} />
              {/* Шапка на макушке между рожками; рожки рисуются поверх. */}
              {outfit.hat && <HatOn item={outfit.hat} fit={HAT_AT.dragon[foal ? 'foal' : 'grown']} line={p.line} />}
              {/* Рожки: у малыша пеньки, дальше — большие полумесяцы. */}
              {(foal ? [STUBS.far, STUBS.near] : [HORNS.far, HORNS.near]).map((d) => (
                <Inked key={d} d={d} fill={`url(#${id('horn')})`} line={p.hornLine} w={1.4} />
              ))}
              {!foal && <path d={HORNS.ridges} stroke={p.hornLine} strokeWidth={0.9} strokeLinecap="round" fill="none" opacity={0.7} />}
              <path d={foal ? STUBS.hi : HORNS.hi} stroke="#fff" strokeWidth={1.1} strokeLinecap="round" fill="none" opacity={0.85} />
              {/* Мордочка общая с пони, сдвинута под голову дракончика. */}
              <g transform={FACE}>
                <path d={dragonBrows(mood)} stroke={p.line} strokeWidth={1.2} strokeLinecap="round" fill="none" />
                {closed ? (
                  <ClosedEyes happy={mood !== 'sleepy'} k={k} lashes={false} />
                ) : (
                  <g className="pony__eyes">
                    {EYES.map((e, i) => (
                      <OpenEye key={i} e={e} ids={{ iris: id('iris'), clip: id(`eye${i}`) }} lid={lid} look={look} k={k} lidFill={p.scale} lashes={false} />
                    ))}
                  </g>
                )}
                {outfit.glasses && <Glasses item={outfit.glasses} eyes={eyeSpots(k)} temples={[[55.4, 24.6]]} line={p.line} />}
              </g>
              <ellipse cx={61.6} cy={40.6} rx={3.6} ry={2.2} fill={CHEEK} opacity={0.7} />
              {/* Ноздри и блик на мордочке. */}
              <path d="M82.6 33.6 q 0.9 -0.9 1.9 -0.4 M86.6 32.6 q 0.7 -0.8 1.5 -0.3" stroke={p.line} strokeWidth={1.2} strokeLinecap="round" fill="none" />
              <ellipse cx={84} cy={28.6} rx={2.2} ry={1.1} fill="#fff" opacity={0.75} />
              <g transform={MOUTH}>
                <Mouth mood={mood} />
              </g>
              {mood === 'eat' && <circle cx={68} cy={41.5} r={3.4} fill="#fda4af" opacity={0.5} />}
              {mood === 'sad' && (
                <path
                  className="pony__tear"
                  d="M60 39 Q 57.5 43.5 60 45.2 Q 62.5 43.5 60 39 Z"
                  fill="#7dd3fc"
                  stroke="#38bdf8"
                  strokeWidth={0.7}
                />
              )}
            </g>
          </g>
          {level >= 3 && (
            <path
              className="pony__sparkle"
              d={star(14, 47, 2.8)}
              fill={STAR}
              stroke={mix(STAR, INK, 0.4)}
              strokeWidth={0.7}
              strokeLinejoin="round"
            />
          )}
        </g>
      </g>
    </g>
  );
}
