import type { ReactNode } from 'react';
import type { Character } from '../../minigames/crossing';

/**
 * Персонажи «Переправы» (§7.1): мультяшные и дружелюбные, поле 100×100, в стиле спрайтов — пухлые формы,
 * мягкая сливовая обводка. scared — глаза круглые и ротик «о» (пугается, когда к нему тянутся).
 */

const LINE = '#5b3a8c';
const s = { stroke: LINE, strokeWidth: 2.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Eyes({ x1, x2, y, scared }: { x1: number; x2: number; y: number; scared: boolean }) {
  if (scared) {
    return (
      <g>
        {[x1, x2].map((x) => (
          <g key={x}>
            <circle cx={x} cy={y} r={5.5} fill="#fff" {...s} strokeWidth={2} />
            <circle cx={x} cy={y + 0.5} r={2.2} fill={LINE} />
          </g>
        ))}
      </g>
    );
  }
  return (
    <g>
      {[x1, x2].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={y} rx={3.4} ry={4.2} fill={LINE} />
          <circle cx={x + 1.2} cy={y - 1.6} r={1.3} fill="#fff" />
        </g>
      ))}
    </g>
  );
}

function Mouth({ x, y, scared, w = 6 }: { x: number; y: number; scared: boolean; w?: number }) {
  return scared ? (
    <ellipse cx={x} cy={y + 1} rx={2.6} ry={3.4} fill="#9f1239" {...s} strokeWidth={1.8} />
  ) : (
    <path d={`M${x - w} ${y} Q ${x} ${y + w * 0.9} ${x + w} ${y}`} fill="none" {...s} strokeWidth={2.2} />
  );
}

const Cheeks = ({ x1, x2, y }: { x1: number; x2: number; y: number }) => (
  <g fill="#fda4af" opacity={0.7}>
    <ellipse cx={x1} cy={y} rx={4.5} ry={3} />
    <ellipse cx={x2} cy={y} rx={4.5} ry={3} />
  </g>
);

function Wolf({ scared }: { scared: boolean }) {
  return (
    <g>
      <path d="M70 80 C 92 78 96 58 86 50 C 86 62 78 70 66 70 Z" fill="#9ca3af" {...s} />
      <ellipse cx={50} cy={78} rx={24} ry={18} fill="#9ca3af" {...s} />
      <ellipse cx={50} cy={82} rx={12} ry={11} fill="#e5e7eb" />
      <path d="M28 34 L 30 10 L 44 24 Z" fill="#9ca3af" {...s} />
      <path d="M72 34 L 70 10 L 56 24 Z" fill="#9ca3af" {...s} />
      <path d="M32 28 L 33 16 L 40 24 Z M68 28 L 67 16 L 60 24 Z" fill="#fbcfe8" />
      <circle cx={50} cy={42} r={25} fill="#9ca3af" {...s} />
      <ellipse cx={50} cy={54} rx={14} ry={10} fill="#f3f4f6" {...s} strokeWidth={2} />
      <ellipse cx={50} cy={48} rx={4.5} ry={3.4} fill={LINE} />
      <Eyes x1={40} x2={60} y={37} scared={scared} />
      <Mouth x={50} y={56} scared={scared} w={5} />
      <Cheeks x1={33} x2={67} y={48} />
    </g>
  );
}

function Goat({ scared }: { scared: boolean }) {
  return (
    <g>
      <ellipse cx={50} cy={80} rx={24} ry={16} fill="#f8fafc" {...s} />
      <path d="M38 22 C 30 10 22 12 22 20" fill="none" stroke="#c08a4b" strokeWidth={6} strokeLinecap="round" />
      <path d="M62 22 C 70 10 78 12 78 20" fill="none" stroke="#c08a4b" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={24} cy={38} rx={11} ry={5.5} fill="#f8fafc" {...s} transform="rotate(-20 24 38)" />
      <ellipse cx={76} cy={38} rx={11} ry={5.5} fill="#f8fafc" {...s} transform="rotate(20 76 38)" />
      <ellipse cx={50} cy={42} rx={21} ry={24} fill="#f8fafc" {...s} />
      <path d="M44 62 Q 50 78 56 62 Z" fill="#e5e7eb" {...s} strokeWidth={2} />
      <ellipse cx={50} cy={52} rx={11} ry={8} fill="#fce7f3" {...s} strokeWidth={2} />
      <ellipse cx={46} cy={51} rx={1.6} ry={1.2} fill={LINE} />
      <ellipse cx={54} cy={51} rx={1.6} ry={1.2} fill={LINE} />
      <Eyes x1={41} x2={59} y={36} scared={scared} />
      <Mouth x={50} y={56} scared={scared} w={4} />
      <Cheeks x1={35} x2={65} y={46} />
    </g>
  );
}

function Cabbage({ scared }: { scared: boolean }) {
  return (
    <g>
      <path d="M16 60 C 8 40 22 22 36 28 C 40 14 60 14 64 28 C 78 22 92 40 84 60 C 86 80 66 92 50 90 C 34 92 14 80 16 60 Z" fill="#86efac" {...s} />
      <circle cx={50} cy={58} r={24} fill="#4ade80" {...s} />
      <path d="M50 34 V 46 M36 44 Q 42 48 44 54 M64 44 Q 58 48 56 54" fill="none" stroke="#16a34a" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M22 54 Q 28 56 30 64 M78 54 Q 72 56 70 64" fill="none" stroke="#22c55e" strokeWidth={2.2} strokeLinecap="round" />
      <Eyes x1={42} x2={58} y={60} scared={scared} />
      <Mouth x={50} y={70} scared={scared} w={4} />
      <Cheeks x1={36} x2={64} y={68} />
    </g>
  );
}

function Fox({ scared }: { scared: boolean }) {
  return (
    <g>
      <path d="M68 82 C 94 84 98 58 84 48 C 86 64 78 72 64 72 Z" fill="#fb923c" {...s} />
      <path d="M84 48 C 88 54 88 60 86 64 C 82 58 80 52 84 48 Z" fill="#fff" />
      <ellipse cx={50} cy={79} rx={22} ry={17} fill="#fb923c" {...s} />
      <ellipse cx={50} cy={83} rx={11} ry={11} fill="#fff7ed" />
      <path d="M26 36 L 28 8 L 46 24 Z" fill="#fb923c" {...s} />
      <path d="M74 36 L 72 8 L 54 24 Z" fill="#fb923c" {...s} />
      <path d="M29 18 L 28 10 L 35 16 Z M71 18 L 72 10 L 65 16 Z" fill={LINE} />
      <path d="M24 38 C 24 20 76 20 76 38 C 76 52 60 64 50 64 C 40 64 24 52 24 38 Z" fill="#fb923c" {...s} />
      <path d="M26 42 C 34 44 42 50 50 64 C 58 50 66 44 74 42 C 72 54 60 64 50 64 C 40 64 28 54 26 42 Z" fill="#fff7ed" />
      <ellipse cx={50} cy={57} rx={4.2} ry={3.2} fill={LINE} />
      <Eyes x1={40} x2={60} y={39} scared={scared} />
      <Mouth x={50} y={60} scared={scared} w={3.5} />
      <Cheeks x1={33} x2={67} y={48} />
    </g>
  );
}

function Chick({ scared }: { scared: boolean }) {
  return (
    <g>
      <path d="M40 88 V 94 M36 94 H 44 M60 88 V 94 M56 94 H 64" stroke="#f97316" strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={50} cy={68} rx={26} ry={22} fill="#fde047" {...s} />
      <path d="M26 64 C 18 60 16 70 24 74 Z" fill="#facc15" {...s} strokeWidth={2} />
      <circle cx={52} cy={38} r={20} fill="#fde047" {...s} />
      <path d="M50 18 C 46 10 54 8 52 16 C 58 10 62 16 54 20" fill="#fde047" {...s} strokeWidth={2} />
      <path d="M68 40 L 80 44 L 68 48 Z" fill="#fb923c" {...s} strokeWidth={2} />
      <Eyes x1={46} x2={62} y={35} scared={scared} />
      {scared && <ellipse cx={64} cy={51} rx={2.4} ry={3} fill="#9f1239" />}
      <Cheeks x1={40} x2={66} y={46} />
    </g>
  );
}

function Grain({ scared }: { scared: boolean }) {
  return (
    <g>
      <path d="M50 26 C 48 16 52 8 56 4 M50 26 C 44 18 40 14 36 12" fill="none" stroke="#a16207" strokeWidth={2.4} strokeLinecap="round" />
      {[0, 1, 2].map((k) => (
        <ellipse key={k} cx={57 - k * 1.5} cy={8 + k * 6} rx={3} ry={4.5} fill="#facc15" {...s} strokeWidth={1.6} transform={`rotate(25 ${57 - k * 1.5} ${8 + k * 6})`} />
      ))}
      <path d="M30 34 C 20 50 18 76 26 88 C 36 94 64 94 74 88 C 82 76 80 50 70 34 Z" fill="#e7c98a" {...s} />
      <path d="M32 34 C 38 26 62 26 68 34 C 62 38 38 38 32 34 Z" fill="#f5deb3" {...s} strokeWidth={2} />
      <path d="M34 36 Q 50 44 66 36" fill="none" stroke="#c2410c" strokeWidth={3} strokeLinecap="round" />
      <Eyes x1={42} x2={58} y={60} scared={scared} />
      <Mouth x={50} y={70} scared={scared} w={4} />
      <Cheeks x1={36} x2={64} y={68} />
    </g>
  );
}

const ART: Record<Character, (p: { scared: boolean }) => ReactNode> = {
  wolf: Wolf,
  goat: Goat,
  cabbage: Cabbage,
  fox: Fox,
  chick: Chick,
  grain: Grain,
};

export function CrossingCharacter({ who, scared = false, className = 'cr-art' }: { who: Character; scared?: boolean; className?: string }) {
  const Art = ART[who];
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <Art scared={scared} />
    </svg>
  );
}

/** Лодка: корпус под героем и грузом (рисуется под ними). */
export function BoatHull({ className = 'cr-hull' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M6 10 H 234 C 230 40 210 56 180 56 H 60 C 30 56 10 40 6 10 Z" fill="#c08a4b" {...s} strokeWidth={3} />
      <path d="M10 10 H 230 V 20 H 10 Z" fill="#e0b07a" {...s} strokeWidth={3} />
      <path d="M40 34 H 200" stroke="#a16207" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
    </svg>
  );
}
