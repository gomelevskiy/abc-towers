import type { ReactNode } from 'react';
import type { Dir } from '../core/types';

/**
 * Значки кнопок — свои SVG вместо эмодзи: эмодзи на Windows и macOS рисуются по-разному (§2).
 * Один стиль: пухлые формы, мягкая сливовая обводка, светлый блик.
 */

const LINE = '#5b3a8c';

function Svg({ children, className = 'icon' }: { children: ReactNode; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      {children}
    </svg>
  );
}

const stroke = { stroke: LINE, strokeWidth: 2.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const ARROW_ROT: Record<Dir, number> = { right: 0, down: 90, left: 180, up: 270 };

/** Толстая стрелка с круглыми краями; цвет — currentColor. */
export function ArrowIcon({ dir, className }: { dir: Dir; className?: string }) {
  return (
    <Svg className={className}>
      <g transform={`rotate(${ARROW_ROT[dir]} 24 24)`}>
        <path
          d="M7 19 H 23 V 9.5 C 23 7.8 24.9 6.9 26.2 8 L 41.5 21.6 C 43 22.9 43 25.1 41.5 26.4 L 26.2 40 C 24.9 41.1 23 40.2 23 38.5 V 29 H 7 C 5.3 29 4 27.7 4 26 V 22 C 4 20.3 5.3 19 7 19 Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <path d="M8 22.5 H 24.5 M26.5 12.5 L 35 20" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.45} />
      </g>
    </Svg>
  );
}

export function MapIcon() {
  return (
    <Svg>
      <path d="M6 12 L 17 8 L 31 12 L 42 8 V 36 L 31 40 L 17 36 L 6 40 Z" fill="#fef3c7" {...stroke} />
      <path d="M17 8 V 36 M31 12 V 40" {...stroke} strokeWidth={2} />
      <path d="M17 8 L 31 12 V 40 L 17 36 Z" fill="#fde68a" />
      <path d="M17 8 V 36 M31 12 V 40" {...stroke} strokeWidth={2} />
      <path d="M10 31 C 14 26 18 30 22 25 C 26 20 30 26 34 19" fill="none" stroke="#f472b6" strokeWidth={2.6} strokeDasharray="1 4.5" strokeLinecap="round" />
      <path d="M36.5 11 C 32.5 11 31 14.5 32.5 17.5 L 36.5 23 L 40.5 17.5 C 42 14.5 40.5 11 36.5 11 Z" fill="#f43f5e" {...stroke} strokeWidth={2} />
      <circle cx={36.5} cy={15.5} r={1.8} fill="#fff" />
    </Svg>
  );
}

export function TrashIcon() {
  return (
    <Svg>
      <path d="M11 16 H 37 L 34.5 40 C 34.3 41.8 32.9 43 31 43 H 17 C 15.1 43 13.7 41.8 13.5 40 Z" fill="#c4b5fd" {...stroke} />
      <path d="M19 22 L 19.8 37 M24 22 V 37 M29 22 L 28.2 37" {...stroke} strokeWidth={2.2} opacity={0.7} />
      <rect x={8} y={10} width={32} height={6.5} rx={3.2} fill="#a78bfa" {...stroke} />
      <path d="M19 10 C 19 6 29 6 29 10" fill="none" {...stroke} />
      <path d="M14.5 19 L 16 36" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
    </Svg>
  );
}

export function BulbIcon() {
  return (
    <Svg>
      <path d="M24 5 C 14.5 5 9.5 12.5 11 20 C 12 25 16.5 27.5 17.5 32 H 30.5 C 31.5 27.5 36 25 37 20 C 38.5 12.5 33.5 5 24 5 Z" fill="#fde047" {...stroke} />
      <path d="M17.5 32 H 30.5 V 37 C 30.5 39 29 40.5 27 40.5 H 21 C 19 40.5 17.5 39 17.5 37 Z" fill="#c4b5fd" {...stroke} />
      <path d="M18 36 H 30" {...stroke} strokeWidth={2} />
      <path d="M21 43.5 H 27" {...stroke} />
      <path d="M16.5 17 C 16.5 13 19 10.5 22 10" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

/** Две стрелки по кругу — блок «повтори» (§3.4). */
export function RepeatIcon() {
  return (
    <Svg>
      <path d="M10 22 C 10 14 16 9 24 9 H 31 V 4.5 L 40 12 L 31 19.5 V 15 H 24 C 19.5 15 16 18.5 16 22 Z" fill="#4ade80" {...stroke} />
      <path d="M38 26 C 38 34 32 39 24 39 H 17 V 43.5 L 8 36 L 17 28.5 V 33 H 24 C 28.5 33 32 29.5 32 26 Z" fill="#60a5fa" {...stroke} />
    </Svg>
  );
}

/** Одна круговая стрелка — «ещё раз». */
export function ReplayIcon() {
  return (
    <Svg>
      <path
        d="M24 8 C 32.8 8 40 15.2 40 24 C 40 32.8 32.8 40 24 40 C 17.4 40 11.8 36 9.4 30.3 L 15 28 C 16.5 31.6 20 34 24 34 C 29.5 34 34 29.5 34 24 C 34 18.5 29.5 14 24 14 C 21.4 14 19 15 17.3 16.7 L 21 20.5 H 8.5 V 8 L 13 12.5 C 15.9 9.7 19.8 8 24 8 Z"
        fill="#60a5fa"
        {...stroke}
      />
    </Svg>
  );
}

export function HomeIcon() {
  return (
    <Svg>
      <path d="M10 22 V 39 C 10 40.7 11.3 42 13 42 H 35 C 36.7 42 38 40.7 38 39 V 22" fill="#fef3c7" {...stroke} />
      <path d="M5 23.5 L 24 7 L 43 23.5" fill="#f472b6" stroke={LINE} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M7.5 21.3 L 24 7 L 40.5 21.3 C 40.5 21.3 34 19 24 19 C 14 19 7.5 21.3 7.5 21.3 Z" fill="#f472b6" />
      <path d="M5 23.5 L 24 7 L 43 23.5" fill="none" {...stroke} />
      <path d="M24 39 C 18 35 17 31.5 18.5 29.5 C 20 27.5 23 28 24 30.5 C 25 28 28 27.5 29.5 29.5 C 31 31.5 30 35 24 39 Z" fill="#f43f5e" />
    </Svg>
  );
}

/** «Поехали» и «дальше»: круглый треугольник; цвет — currentColor. */
export function PlayIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M15 8.5 C 15 6.6 17 5.4 18.7 6.4 L 39.5 21.4 C 41.2 22.6 41.2 25.4 39.5 26.6 L 18.7 41.6 C 17 42.6 15 41.4 15 39.5 Z" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
      <path d="M19 13 L 19 22" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
    </Svg>
  );
}

/** Листать районы карты. */
export function TurnIcon({ dir }: { dir: 'left' | 'right' }) {
  return (
    <Svg>
      <path
        d={dir === 'right' ? 'M18 9 L 34 24 L 18 39' : 'M30 9 L 14 24 L 30 39'}
        fill="none"
        stroke="currentColor"
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function LockIcon({ open = false, className }: { open?: boolean; className?: string }) {
  return (
    <Svg className={className}>
      <path
        d={open ? 'M15 21 V 14 C 15 8 19 5 24 5 C 29 5 31.5 8 32.5 11' : 'M15 21 V 15 C 15 9 19 6 24 6 C 29 6 33 9 33 15 V 21'}
        fill="none"
        stroke="#94a3b8"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <rect x={9} y={20} width={30} height={23} rx={6} fill="#fbbf24" {...stroke} />
      <circle cx={24} cy={30} r={3.2} fill={LINE} />
      <path d="M24 31 V 36" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
      <path d="M13 24 V 30" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.6} />
    </Svg>
  );
}

/** Звёздочка с мягкими углами — звёзды уровня. */
export const STAR_PATH =
  'M24 4.5 L 29.6 16.4 L 42.6 18 C 43.6 18.1 44 19.4 43.2 20.1 L 33.6 29 L 36.1 41.9 C 36.3 42.9 35.2 43.7 34.3 43.2 L 24 37 L 13.7 43.2 C 12.8 43.7 11.7 42.9 11.9 41.9 L 14.4 29 L 4.8 20.1 C 4 19.4 4.4 18.1 5.4 18 L 18.4 16.4 Z';

export function StarIcon({ on = true, className }: { on?: boolean; className?: string }) {
  return (
    <Svg className={className}>
      <path d={STAR_PATH} fill={on ? '#fcd34d' : '#ede9fe'} stroke={on ? '#d97706' : '#c4b5fd'} strokeWidth={2.6} strokeLinejoin="round" />
      {on && <path d="M17 20 L 22 19" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.8} />}
    </Svg>
  );
}

/** Губки — «первый звук слова» (§4.3). */
export function LipsIcon() {
  return (
    <Svg>
      <path d="M4 24 C 10 15 17 13 21 16 C 22.5 17 25.5 17 27 16 C 31 13 38 15 44 24 C 38 34 31 38 24 38 C 17 38 10 34 4 24 Z" fill="#fb7185" {...stroke} />
      <path d="M4 24 C 14 27 34 27 44 24" fill="none" {...stroke} />
      <path d="M15 30 C 18 32 21 33 24 33" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.6} />
    </Svg>
  );
}

/** Шестерёнка — вход в родительское меню (§6). */
export function GearIcon() {
  const teeth = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <Svg>
      {teeth.map((a) => (
        <rect key={a} x={20.5} y={3.5} width={7} height={11} rx={2.5} fill="#c4b5fd" {...stroke} strokeWidth={2} transform={`rotate(${a} 24 24)`} />
      ))}
      <circle cx={24} cy={24} r={13} fill="#c4b5fd" {...stroke} />
      <circle cx={24} cy={24} r={5.5} fill="#f3efff" {...stroke} strokeWidth={2.2} />
      <path d="M15.5 20 C 17 16.5 19.5 14.8 22.5 14.3" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
    </Svg>
  );
}

/** Коробка с игрушками — вход в мини-игры домика (§7.1): открытый ящик, из него торчат мячик и звёздочка. */
export function ToyBoxIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <circle cx={18} cy={17} r={8} fill="#60a5fa" {...stroke} />
      <path d="M10.5 15 C 14 17 22 17 25.5 15" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />
      <path d={STAR_PATH} transform="translate(22 2) scale(0.48)" fill="#fcd34d" stroke={LINE} strokeWidth={5} strokeLinejoin="round" />
      <path d="M6 22 L 9 42 C 9.3 43.2 10.3 44 11.5 44 H 36.5 C 37.7 44 38.7 43.2 39 42 L 42 22 Z" fill="#f9a8d4" {...stroke} />
      <path d="M4 18 H 44 V 23 C 44 24.1 43.1 25 42 25 H 6 C 4.9 25 4 24.1 4 23 Z" fill="#f472b6" {...stroke} />
      <circle cx={24} cy={34} r={4.5} fill="#fef3c7" {...stroke} strokeWidth={2} />
      <path d="M11 29 L 12.5 39" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.6} />
    </Svg>
  );
}

/** «Волшебная коробка» (§4.11): подарок с бантом — карточка 🎁 и кнопка пульта. */
export function GiftIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M8 20 H 40 V 41 C 40 42.7 38.7 44 37 44 H 11 C 9.3 44 8 42.7 8 41 Z" fill="#f9a8d4" {...stroke} />
      <path d="M5 14 H 43 V 21 H 5 Z" fill="#f472b6" {...stroke} strokeLinejoin="round" />
      <path d="M20.5 14 H 27.5 V 44 H 20.5 Z" fill="#fde047" {...stroke} strokeLinejoin="round" />
      <path d="M24 14 C 18 4 9 6 12 11.5 C 14 14 19 14 24 14 Z" fill="#c084fc" {...stroke} strokeLinejoin="round" />
      <path d="M24 14 C 30 4 39 6 36 11.5 C 34 14 29 14 24 14 Z" fill="#c084fc" {...stroke} strokeLinejoin="round" />
      <path d="M12 25 V 38" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
    </Svg>
  );
}

/** Шкаф-гардероб (§7.3): створки приоткрыты, внутри на вешалке курточка. */
export function WardrobeIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M7 6 H 41 C 42.7 6 44 7.3 44 9 V 41 H 4 V 9 C 4 7.3 5.3 6 7 6 Z" fill="#c4b5fd" {...stroke} />
      <path d="M9 11 H 39 V 37 H 9 Z" fill="#fef3c7" {...stroke} strokeWidth={2} />
      <path d="M12 14 H 36" stroke={LINE} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M24 14 V 17 M24 17 L 16 21 H 32 Z" fill="none" stroke={LINE} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M18 21 L 14 25 L 16.5 27.5 L 18 26 V 35 H 30 V 26 L 31.5 27.5 L 34 25 L 30 21 C 28 23 20 23 18 21 Z" fill="#fb7185" {...stroke} strokeWidth={1.8} />
      <circle cx={24} cy={27} r={1.2} fill="#fde047" />
      <circle cx={24} cy={31} r={1.2} fill="#fde047" />
      <path d="M4 41 H 44 V 43 H 4 Z M8 43 V 45 M40 43 V 45" fill="#a78bfa" {...stroke} strokeWidth={2} />
      <path d="M7.5 10 V 34" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
    </Svg>
  );
}

/** «Готово» в «Раскраске» (§7.1): толстая галочка; цвет — currentColor. */
export function CheckIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M8 25 L 19 36 L 40 12" fill="none" stroke="currentColor" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Ластик палитры «Раскраски»: розово-белый брусок. */
export function EraserIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M8 30 L 26 12 L 40 26 L 26 40 H 18 Z" fill="#fbcfe8" {...stroke} />
      <path d="M8 30 L 15 23 L 29 37 L 26 40 H 18 Z" fill="#fff" {...stroke} />
      <path d="M22 42 H 42" {...stroke} />
    </Svg>
  );
}
