import { useId } from 'react';
import type { Hero } from '../../pet/pet';
import { lightOf, mix, outlineOf, shiftHue, tone } from './color';
import type { PonyColors } from './Pony';
import { dragonColors } from './dragonColors';

const SHELL = 'M50 10 C 70 10 80 44 79 64 C 78 81 66 90 50 90 C 34 90 22 81 21 64 C 20 44 30 10 50 10 Z';
const BAND = 'M21.5 54 L 29 47 L 36.5 54 L 44 47 L 51.5 54 L 59 47 L 66.5 54 L 74 47 L 78.7 51.5';

/** Чешуйки яйца дракончика: ряды полукругов вразбежку (§7.2). */
const SCALES = Array.from({ length: 14 }, (_, r) => {
  const y = 12 + r * 6;
  let d = '';
  for (let x = 10 + (r % 2) * 5; x < 90; x += 10) d += `M${x} ${y} a 5 5 0 0 0 10 0 `;
  return d;
}).join('');
/** Пояс крупных чешуек посередине — вместо зигзага у пони. */
const SCALE_BAND = Array.from({ length: 8 }, (_, i) => {
  const x = 12 + i * 10;
  return `M${x} 41.5 L ${x} 47 a 5 5.6 0 0 0 10 0 L ${x + 10} 41.5 Z`;
}).join(' ');

/**
 * Яйцо питомца (§7): цвета шёрстки, зигзаг и пятнышки — цвета гривы. cracked — трещинка перед вылуплением.
 * У дракончика яйцо чешуйчатое: ряды чешуек и пояс крупных чешуек цвета гривы.
 */
export function Egg({ size, colors, hero = 'pony', cracked = false }: { size: number; colors: PonyColors; hero?: Hero; cracked?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const shell = `egg-shell-${uid}`;
  const clip = `egg-clip-${uid}`;
  // Яйцо дракончика — того же тона, что его будущая чешуя: ребёнок получает того, кого выбрал.
  const body = hero === 'dragon' ? dragonColors(colors).scale : colors.body;
  const line = outlineOf(body);
  return (
    <g transform={`scale(${size / 100})`}>
      <defs>
        <radialGradient id={shell} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={mix(body, '#ffffff', 0.7)} />
          <stop offset="0.55" stopColor={body} />
          <stop offset="1" stopColor={tone(body, Math.min(0.7, lightOf(body) - 0.1))} />
        </radialGradient>
        <clipPath id={clip}>
          <path d={SHELL} />
        </clipPath>
      </defs>
      <ellipse cx={50} cy={92} rx={24} ry={4} fill="#3b1f47" opacity={0.12} />
      <g className="egg">
        <path d={SHELL} fill={line} transform="translate(0.8 1.3)" />
        <path d={SHELL} fill={`url(#${shell})`} />
        <g clipPath={`url(#${clip})`}>
          {hero === 'dragon' ? (
            <>
              <path d={SCALES} fill="none" stroke={mix(body, line, 0.45)} strokeWidth={1.3} strokeLinecap="round" opacity={0.6} />
              <path d={SCALE_BAND} fill={colors.mane} stroke={tone(colors.mane, 0.35)} strokeWidth={1.1} strokeLinejoin="round" />
              {Array.from({ length: 8 }, (_, i) => (
                <ellipse key={i} cx={15.6 + i * 10} cy={46} rx={1.4} ry={1.1} fill="#fff" opacity={0.75} />
              ))}
            </>
          ) : (
            <>
              <path d={BAND} fill="none" stroke={colors.mane} strokeWidth={7} strokeLinejoin="round" />
              <path d={BAND} fill="none" stroke={mix(colors.mane, '#ffffff', 0.45)} strokeWidth={2} strokeLinejoin="round" transform="translate(0 -1.5)" />
            </>
          )}
          {hero === 'pony' && [
            [40, 30, 6, colors.mane],
            [60, 36, 4.5, shiftHue(colors.mane, 40, 0.72)],
            [42, 72, 6.5, shiftHue(colors.mane, -40, 0.72)],
            [64, 70, 4, colors.mane],
            [28, 64, 3, shiftHue(colors.mane, 40, 0.72)],
          ].map(([x, y, r, fill]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill as string} opacity={0.85} />
          ))}
          {/* Плоская тень справа-снизу и светлый край слева — объём как в рисованном мультфильме. */}
          <path d="M80 20 C 70 46 64 76 40 92 L 90 95 L 92 20 Z" fill={tone(body, 0.5)} opacity={0.17} />
          <path d="M27 60 C 26 46 31 30 40 20" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7} />
        </g>
        <path d={SHELL} fill="none" stroke={line} strokeWidth={1.8} />
        <ellipse cx={37} cy={25} rx={5} ry={9} fill="#fff" opacity={0.6} transform="rotate(24 37 25)" />
        <circle cx={33} cy={38} r={2} fill="#fff" opacity={0.6} />
        {cracked && (
          <path
            d="M24 42 L 32 37 L 38 45 L 46 35 L 53 44 L 61 36 L 68 43 L 76 38"
            fill="none"
            stroke={line}
            strokeWidth={2.6}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}
      </g>
    </g>
  );
}
