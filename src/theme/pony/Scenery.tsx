import { useId } from 'react';

const uidOf = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '');

/** Пушистое дерево-облачко с цветочками (не яблоками — яблоки на поле собирают). */
export function Tree({ size }: { size: number }) {
  const uid = uidOf(useId());
  const leaf = `tree-leaf-${uid}`;
  return (
    <g transform={`scale(${size / 100})`}>
      <defs>
        <radialGradient id={leaf} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#bbf7d0" />
          <stop offset="0.5" stopColor="#4ade80" />
          <stop offset="1" stopColor="#22a052" />
        </radialGradient>
      </defs>
      <ellipse cx={50} cy={89} rx={28} ry={5} fill="#14532d" opacity={0.15} />
      <path d="M43 88 C 45 78 45 66 44 58 H 56 C 55 66 55 78 57 88 Z" fill="#c08457" stroke="#7c4a24" strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M47 82 C 48 74 48 68 47.5 62" stroke="#e0b088" strokeWidth={2} strokeLinecap="round" />
      <path
        d="M30 66 C 16 66 12 50 22 44 C 18 30 32 20 42 24 C 46 12 64 12 66 24 C 78 20 88 32 82 44 C 92 52 84 68 70 66 C 64 72 54 70 50 66 C 44 72 34 71 30 66 Z"
        fill={`url(#${leaf})`}
        stroke="#2f8a43"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <path d="M30 40 C 32 34 36 31 41 31" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      {[
        [38, 48],
        [62, 36],
        [68, 56],
        [48, 30],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={3.6} fill="#fbcfe8" stroke="#ec4899" strokeWidth={1.2} />
          <circle cx={x} cy={y} r={1.3} fill="#fde047" />
        </g>
      ))}
    </g>
  );
}

/** Круглый камушек с бликом и травинками. */
export function Rock({ size }: { size: number }) {
  const uid = uidOf(useId());
  const stone = `rock-${uid}`;
  return (
    <g transform={`scale(${size / 100})`}>
      <defs>
        <radialGradient id={stone} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f1f5f9" />
          <stop offset="0.55" stopColor="#cbd5e1" />
          <stop offset="1" stopColor="#94a3b8" />
        </radialGradient>
      </defs>
      <ellipse cx={50} cy={84} rx={36} ry={6} fill="#14532d" opacity={0.15} />
      <path
        d="M16 78 C 12 62 22 46 36 44 C 42 34 60 32 68 42 C 82 44 90 60 84 78 C 70 86 30 86 16 78 Z"
        fill={`url(#${stone})`}
        stroke="#64748b"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <path d="M58 46 C 60 54 56 60 50 64" stroke="#94a3b8" strokeWidth={2} strokeLinecap="round" fill="none" />
      <ellipse cx={36} cy={56} rx={8} ry={4} fill="#fff" opacity={0.7} transform="rotate(-25 36 56)" />
      <path d="M14 82 C 16 76 18 74 20 72 M20 83 C 21 78 23 76 25 75 M80 82 C 82 77 84 76 87 75" stroke="#4ade80" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Лужица-прудик с кувшинкой: обходить, а не наступать. */
export function Puddle({ size }: { size: number }) {
  return (
    <g transform={`scale(${size / 100})`}>
      <path
        d="M14 62 C 10 48 28 38 46 42 C 62 34 88 42 86 58 C 92 72 70 82 52 78 C 36 84 12 78 14 62 Z"
        fill="#7dd3fc"
        stroke="#0284c7"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <path d="M26 56 C 32 50 40 48 46 50 M60 70 C 66 70 72 68 76 64" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.85} />
      <path d="M58 52 a10 7 0 1 0 8 -6 l -6 6 Z" fill="#4ade80" stroke="#15803d" strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={38} cy={66} r={3.4} fill="#fbcfe8" stroke="#ec4899" strokeWidth={1.2} />
    </g>
  );
}

/** Блестящее яблочко с листиком. */
export function Apple({ size }: { size: number }) {
  const uid = uidOf(useId());
  const skin = `apple-${uid}`;
  return (
    <g transform={`scale(${size / 100})`}>
      <defs>
        <radialGradient id={skin} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fca5a5" />
          <stop offset="0.45" stopColor="#ef4444" />
          <stop offset="1" stopColor="#b91c1c" />
        </radialGradient>
      </defs>
      <path d="M50 36 C 47 30 46 26 47 22" stroke="#7c4a24" strokeWidth={3.4} strokeLinecap="round" fill="none" />
      <path
        d="M50 36 C 40 28 26 32 26 48 C 26 66 38 80 50 76 C 62 80 74 66 74 48 C 74 32 60 28 50 36 Z"
        fill={`url(#${skin})`}
        stroke="#991b1b"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <path d="M52 26 C 56 18 66 16 72 20 C 68 28 60 30 52 26 Z" fill="#4ade80" stroke="#15803d" strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx={37} cy={46} rx={4} ry={7} fill="#fff" opacity={0.7} transform="rotate(20 37 46)" />
    </g>
  );
}
