import type { Paint } from '../../core/types';

/** Рисунки «Если-поляны» (§4.12) в квадрате 100×100: речка, мост, цветок-кнопка, камень, яма, цветная клетка. */

export const PAINT_FILL: Record<Paint, string> = { red: '#ef4444', blue: '#3b82f6' };
export const PAINT_LINE: Record<Paint, string> = { red: '#b91c1c', blue: '#1d4ed8' };
const PAINT_LIGHT: Record<Paint, string> = { red: '#fca5a5', blue: '#93c5fd' };

/** Вода речки: голубая клетка с волнами. */
export function Water({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <rect x={1} y={1} width={98} height={98} rx={14} fill="#7dd3fc" />
      <rect x={1} y={1} width={98} height={98} rx={14} fill="none" stroke="#38bdf8" strokeWidth={3} />
      {[26, 52, 78].map((y, i) => (
        <path
          key={y}
          d={`M${14 + (i % 2) * 8} ${y} q 8 -6 16 0 t 16 0 t 16 0 t 16 0`}
          stroke="#e0f2fe"
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </g>
  );
}

/**
 * Мост через речку: вода, по краям — столбики цвета моста. Поднятый мост сложен у дальнего берега (узкая планка),
 * опущенный — настил на всю клетку; переход анимирует CSS. across — речка вертикальная, мост идёт влево-вправо.
 */
export function Bridge({ size, color, down, across }: { size: number; color: Paint; down: boolean; across: boolean }) {
  const posts = across
    ? [
        [8, 14],
        [8, 86],
        [92, 14],
        [92, 86],
      ]
    : [
        [14, 8],
        [86, 8],
        [14, 92],
        [86, 92],
      ];
  return (
    <g transform={`scale(${size / 100})`}>
      <Water size={100} />
      <g transform={across ? undefined : 'rotate(90 50 50)'}>
        <g className={down ? 'mbridge__deck mbridge__deck--down' : 'mbridge__deck'}>
          <rect x={4} y={22} width={92} height={56} rx={8} fill="#d6a46c" stroke="#8b5a2b" strokeWidth={3} />
          {[20, 36, 52, 68, 84].map((x) => (
            <path key={x} d={`M${x} 24 V 76`} stroke="#8b5a2b" strokeWidth={2.4} opacity={0.7} />
          ))}
          <path d="M6 24 H 94 M6 76 H 94" stroke={PAINT_FILL[color]} strokeWidth={5} strokeLinecap="round" />
        </g>
      </g>
      {/* Поднятый мост — цветные шлагбаумы на обоих берегах: цвет моста виден издалека; опущенный — убраны. */}
      {!down &&
        (across
        ? [
            [8, 14, 8, 86],
            [92, 14, 92, 86],
          ]
        : [
            [14, 8, 86, 8],
            [14, 92, 86, 92],
          ]
      ).map(([x1, y1, x2, y2]) => (
        <path key={`${x1}-${y1}`} d={`M${x1} ${y1} L ${x2} ${y2}`} stroke={PAINT_FILL[color]} strokeWidth={6} strokeLinecap="round" />
        ))}
      {posts.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={10} fill={PAINT_FILL[color]} stroke={PAINT_LINE[color]} strokeWidth={2.5} />
          <circle cx={x - 2.5} cy={y - 2.5} r={2.5} fill="#fff" opacity={0.7} />
        </g>
      ))}
    </g>
  );
}

/** Цветок-кнопка: пять лепестков цвета моста и круглая кнопка в середине; нажатый — приплюснут и светится. */
export function ButtonFlower({ size, color, pressed }: { size: number; color: Paint; pressed: boolean }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={86} rx={26} ry={6} fill="#14532d" opacity={0.15} />
      {pressed && <circle cx={50} cy={52} r={44} fill="#fef08a" opacity={0.55} className="mflower__glow" />}
      <g className={pressed ? 'mflower mflower--pressed' : 'mflower'}>
        {[0, 72, 144, 216, 288].map((a) => (
          <g key={a} transform={`rotate(${a} 50 52)`}>
            <ellipse cx={50} cy={30} rx={13} ry={17} fill={PAINT_FILL[color]} stroke={PAINT_LINE[color]} strokeWidth={2.5} />
            <path d="M50 36 C 48 31 48 26 50 20" stroke={PAINT_LIGHT[color]} strokeWidth={3} strokeLinecap="round" fill="none" />
          </g>
        ))}
        <circle cx={50} cy={52} r={14} fill="#fde68a" stroke="#d97706" strokeWidth={2.5} />
        <circle cx={45} cy={52} r={2.6} fill="#b45309" />
        <circle cx={55} cy={52} r={2.6} fill="#b45309" />
      </g>
    </g>
  );
}

/** Камень-валун, который можно толкать. */
export function Stone({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={84} rx={32} ry={7} fill="#1f2937" opacity={0.18} />
      <path d="M18 72 C 12 50 26 24 50 22 C 74 20 90 42 84 68 C 80 82 26 86 18 72 Z" fill="#a8a29e" stroke="#57534e" strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M30 44 C 34 34 44 30 52 31" stroke="#e7e5e4" strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M58 60 q 8 -2 12 4" stroke="#78716c" strokeWidth={3} strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Яма: тёмная ямка с земляным краем; засыпанная — камень вровень с травой, по нему можно идти. */
export function Pit({ size, filled }: { size: number; filled: boolean }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={52} rx={42} ry={36} fill="#a16207" stroke="#713f12" strokeWidth={3} />
      <ellipse cx={50} cy={55} rx={33} ry={27} fill={filled ? '#a8a29e' : '#3f2a14'} className="mpit__hole" />
      {filled && <path d="M30 50 C 36 42 50 40 62 42" stroke="#e7e5e4" strokeWidth={5} strokeLinecap="round" fill="none" />}
    </g>
  );
}

/** Окрашенная клетка правил: цветная подушечка с белой каймой. */
export function PaintTile({ size, color }: { size: number; color: Paint }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <rect x={6} y={6} width={88} height={88} rx={20} fill={PAINT_FILL[color]} opacity={0.85} />
      <rect x={14} y={14} width={72} height={72} rx={14} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} strokeDasharray="10 8" />
    </g>
  );
}
