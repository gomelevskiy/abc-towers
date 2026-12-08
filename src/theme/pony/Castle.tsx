import { useId, type ReactNode } from 'react';

/**
 * Замок — цель уровня. У каждого района свой сказочный замок (§6), но дверь у всех на одном месте
 * (x 40–60, низ 88): поверх неё ложится решётка ворот (Gate).
 */

const uidOf = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '');

/** Линия с «весом»: копия формы цвета обводки снизу-справа и тонкая обводка сверху. */
function Ink({ d, fill, line, w = 2 }: { d: string; fill: string; line: string; w?: number }) {
  return (
    <g>
      <path d={d} fill={line} transform="translate(0.6 1)" />
      <path d={d} fill={fill} stroke={line} strokeWidth={w} strokeLinejoin="round" />
    </g>
  );
}

/** Арочная дверь — у всех замков одна и та же. */
function Door({ fill = '#f59e0b', line = '#9a3412' }: { fill?: string; line?: string }) {
  return (
    <g>
      <Ink d="M40 88 V 74 a10 10 0 0 1 20 0 V 88 Z" fill={fill} line={line} />
      <path d="M50 64.5 V 88" stroke={line} strokeWidth={1.4} opacity={0.6} />
      <circle cx={55} cy={79} r={1.5} fill="#fff7ed" />
    </g>
  );
}

const Shadow = () => <ellipse cx={50} cy={90} rx={42} ry={5} fill="#3b1f47" opacity={0.14} />;

const Flag = ({ x, y, fill, line }: { x: number; y: number; fill: string; line: string }) => (
  <g>
    <path d={`M${x} ${y} V ${y - 8}`} stroke={line} strokeWidth={1.6} strokeLinecap="round" />
    <path d={`M${x} ${y - 8} Q ${x + 5} ${y - 9.5} ${x + 8} ${y - 6} Q ${x + 4} ${y - 3.5} ${x} ${y - 3.5} Z`} fill={fill} stroke={line} strokeWidth={1.1} strokeLinejoin="round" />
  </g>
);

const Window = ({ x, y, w = 8, fill = '#7dd3fc', line }: { x: number; y: number; w?: number; fill?: string; line: string }) => (
  <path d={`M${x} ${y + w * 0.75} V ${y + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V ${y + w * 0.75 + w * 0.4} H ${x} Z`} fill={fill} stroke={line} strokeWidth={1.5} />
);

/** Классический розовый замок — запасной, если район неизвестен. */
function Classic({ g }: { g: (n: string) => string }) {
  const L = '#b4588a';
  const R = '#5b2fa8';
  const tower = (x: number) => (
    <g key={x}>
      <Ink d={`M${x} 40 H ${x + 20} V 88 H ${x} Z`} fill={`url(#${g('wall')})`} line={L} />
      <Ink d={`M${x - 3} 41 Q ${x + 10} 35 ${x + 23} 41 L ${x + 10} 12 Z`} fill={`url(#${g('roof')})`} line={R} />
      <Flag x={x + 10} y={12} fill="#f472b6" line="#be185d" />
      <Window x={x + 6} y={54} line={L} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={g('wall')} x1="0" x2="1">
          <stop offset="0" stopColor="#fff6fb" />
          <stop offset="1" stopColor="#fbd3e9" />
        </linearGradient>
        <linearGradient id={g('roof')} x1="0" x2="1">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <Ink d="M24 46 V 36 H 31 V 41 H 38 V 36 H 45 V 41 H 55 V 36 H 62 V 41 H 69 V 36 H 76 V 88 H 24 Z" fill={`url(#${g('wall')})`} line={L} />
      <Ink d="M38 36 L 50 14 L 62 36 Z" fill={`url(#${g('roof')})`} line={R} />
      <Flag x={50} y={14} fill="#fcd34d" line="#d97706" />
      {tower(8)}
      {tower(72)}
      <Window x={44} y={47} w={12} line={L} />
      <Door />
    </g>
  );
}

/** 1. Облачная долина: замок на облаке, башенки с пушистыми облачными макушками. */
function CloudCastle({ g }: { g: (n: string) => string }) {
  const L = '#3b82f6';
  const puff = (cx: number, cy: number, s: number) =>
    `M${cx - 12 * s} ${cy + 4 * s} C ${cx - 17 * s} ${cy + 4 * s} ${cx - 17 * s} ${cy - 4 * s} ${cx - 11 * s} ${cy - 4 * s} C ${cx - 11 * s} ${cy - 11 * s} ${cx - 2 * s} ${cy - 13 * s} ${cx + 1 * s} ${cy - 7 * s} C ${cx + 5 * s} ${cy - 12 * s} ${cx + 14 * s} ${cy - 9 * s} ${cx + 12 * s} ${cy - 2 * s} C ${cx + 17 * s} ${cy - 1 * s} ${cx + 16 * s} ${cy + 5 * s} ${cx + 11 * s} ${cy + 4 * s} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={g('wall')} x1="0" x2="1">
          <stop offset="0" stopColor="#e6f2ff" />
          <stop offset="1" stopColor="#9fc8f5" />
        </linearGradient>
      </defs>
      {[18, 82].map((x) => (
        <g key={x}>
          <Ink d={`M${x - 9} 36 H ${x + 9} V 86 H ${x - 9} Z`} fill={`url(#${g('wall')})`} line={L} />
          <Ink d={puff(x, 32, 1)} fill="#fff" line={L} />
          <Window x={x - 4} y={52} line={L} fill="#bae6fd" />
        </g>
      ))}
      <Ink d="M27 44 H 73 V 88 H 27 Z" fill={`url(#${g('wall')})`} line={L} />
      <Ink d={puff(50, 36, 1.35)} fill="#fff" line={L} />
      <path d="M38 30 C 40 26 44 24 48 25" stroke="#bae6fd" strokeWidth={2} strokeLinecap="round" fill="none" />
      <Flag x={50} y={20} fill="#60a5fa" line="#1d4ed8" />
      <Window x={45} y={48} w={10} line={L} fill="#bae6fd" />
      <Door fill="#93c5fd" line="#1e40af" />
      {/* Облако-основание. */}
      <Ink d="M2 90 C -2 84 4 78 11 80 C 12 74 22 72 26 78 C 30 75 36 77 38 82 L 38 92 H 6 C 3 92 2 91 2 90 Z" fill="#fff" line={L} w={1.6} />
      <Ink d="M98 90 C 102 84 96 78 89 80 C 88 74 78 72 74 78 C 70 75 64 77 62 82 L 62 92 H 94 C 97 92 98 91 98 90 Z" fill="#fff" line={L} w={1.6} />
    </g>
  );
}

/** 2. Яблоневый сад: башни-яблоки с листьями-крышами, стена в красную полоску. */
function AppleCastle({ g }: { g: (n: string) => string }) {
  const L = '#991b1b';
  const apple = (cx: number, cy: number, r: number) =>
    `M${cx} ${cy - r * 0.75} C ${cx - r * 0.5} ${cy - r * 1.15} ${cx - r * 1.1} ${cy - r * 0.8} ${cx - r} ${cy} C ${cx - r * 0.95} ${cy + r * 0.8} ${cx - r * 0.4} ${cy + r} ${cx} ${cy + r * 0.85} C ${cx + r * 0.4} ${cy + r} ${cx + r * 0.95} ${cy + r * 0.8} ${cx + r} ${cy} C ${cx + r * 1.1} ${cy - r * 0.8} ${cx + r * 0.5} ${cy - r * 1.15} ${cx} ${cy - r * 0.75} Z`;
  const leaf = (x: number, y: number, s: number) => (
    <g>
      <path d={`M${x} ${y} V ${y - 6 * s}`} stroke="#7c4a24" strokeWidth={2.2} strokeLinecap="round" />
      <Ink d={`M${x + 1} ${y - 4 * s} C ${x + 5 * s} ${y - 12 * s} ${x + 14 * s} ${y - 12 * s} ${x + 17 * s} ${y - 8 * s} C ${x + 12 * s} ${y - 2 * s} ${x + 5 * s} ${y - 1 * s} ${x + 1} ${y - 4 * s} Z`} fill="#4ade80" line="#15803d" w={1.5} />
    </g>
  );
  return (
    <g>
      <defs>
        <radialGradient id={g('apple')} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fca5a5" />
          <stop offset="0.5" stopColor="#ef4444" />
          <stop offset="1" stopColor="#b91c1c" />
        </radialGradient>
      </defs>
      <Ink d="M10 88 V 60 H 90 V 88 Z" fill="#fff7ed" line="#b45309" />
      <path d="M10 66 H 90" stroke="#f87171" strokeWidth={3} />
      {[16, 84].map((x) => (
        <g key={x}>
          <Ink d={apple(x, 46, 13)} fill={`url(#${g('apple')})`} line={L} />
          <ellipse cx={x - 5} cy={42} rx={3} ry={5} fill="#fff" opacity={0.6} transform={`rotate(20 ${x - 5} 42)`} />
          {leaf(x, 37, 0.9)}
          <Window x={x - 4} y={44} line={L} fill="#fde68a" />
        </g>
      ))}
      <Ink d={apple(50, 40, 21)} fill={`url(#${g('apple')})`} line={L} />
      <ellipse cx={41} cy={33} rx={4} ry={7} fill="#fff" opacity={0.6} transform="rotate(20 41 33)" />
      {leaf(50, 26, 1.2)}
      <Window x={44} y={38} w={12} line={L} fill="#fde68a" />
      <Door fill="#f59e0b" line="#7c2d12" />
    </g>
  );
}

/** 3. Цветочный луг: башни-бутоны с крышами из лепестков, цветочки на стенах. */
function FlowerCastle({ g }: { g: (n: string) => string }) {
  const L = '#be185d';
  const bud = (cx: number, base: number, w: number, h: number, fill: string) => (
    <g>
      <Ink
        d={`M${cx - w} ${base} C ${cx - w} ${base - h * 0.5} ${cx - w * 0.9} ${base - h * 0.85} ${cx - w * 0.45} ${base - h} L ${cx - w * 0.2} ${base - h * 0.75} L ${cx} ${base - h * 1.1} L ${cx + w * 0.2} ${base - h * 0.75} L ${cx + w * 0.45} ${base - h} C ${cx + w * 0.9} ${base - h * 0.85} ${cx + w} ${base - h * 0.5} ${cx + w} ${base} Z`}
        fill={fill}
        line={L}
      />
      <path d={`M${cx - w * 0.55} ${base - h * 0.2} C ${cx - w * 0.6} ${base - h * 0.5} ${cx - w * 0.5} ${base - h * 0.7} ${cx - w * 0.35} ${base - h * 0.85}`} stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.7} />
    </g>
  );
  const blossom = (x: number, y: number, c: string) => (
    <g key={`${x}-${y}`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={x} cy={y - 2.6} r={2} fill={c} transform={`rotate(${a} ${x} ${y})`} />
      ))}
      <circle cx={x} cy={y} r={1.6} fill="#fde047" />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={g('wall')} x1="0" x2="1">
          <stop offset="0" stopColor="#fffbeb" />
          <stop offset="1" stopColor="#fde68a" />
        </linearGradient>
      </defs>
      {[16, 84].map((x) => (
        <g key={x}>
          <Ink d={`M${x - 9} 46 H ${x + 9} V 88 H ${x - 9} Z`} fill={`url(#${g('wall')})`} line="#b45309" />
          {bud(x, 47, 11, 22, '#f9a8d4')}
          <Window x={x - 4} y={58} line="#b45309" fill="#bbf7d0" />
        </g>
      ))}
      <Ink d="M26 50 H 74 V 88 H 26 Z" fill={`url(#${g('wall')})`} line="#b45309" />
      {bud(50, 51, 17, 34, '#c4b5fd')}
      <Window x={45} y={54} w={10} line="#b45309" fill="#bbf7d0" />
      {/* Зелёный вьюнок и цветы на стенах. */}
      <path d="M26 80 C 31 74 29 66 34 60 M74 80 C 69 74 71 66 66 60" stroke="#22c55e" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      {blossom(32, 70, '#f472b6')}
      {blossom(68, 66, '#60a5fa')}
      {blossom(16, 78, '#f87171')}
      {blossom(84, 76, '#c084fc')}
      <Door fill="#4ade80" line="#166534" />
    </g>
  );
}

/** 4. Хрустальные горы: башни-кристаллы с гранями и бликами. */
function CrystalCastle({ g }: { g: (n: string) => string }) {
  const L = '#6d28d9';
  const crystal = (cx: number, base: number, w: number, h: number, key: string) => (
    <g key={key}>
      <Ink d={`M${cx - w} ${base} V ${base - h * 0.6} L ${cx} ${base - h} L ${cx + w} ${base - h * 0.6} V ${base} Z`} fill={`url(#${g('ice')})`} line={L} />
      <path d={`M${cx} ${base - h} V ${base} M${cx - w} ${base - h * 0.6} L ${cx} ${base - h * 0.5} L ${cx + w} ${base - h * 0.6}`} stroke={L} strokeWidth={1.2} fill="none" opacity={0.5} />
      <path d={`M${cx - w} ${base - h * 0.6} L ${cx} ${base - h} L ${cx} ${base - h * 0.5} Z`} fill="#fff" opacity={0.55} />
    </g>
  );
  const glint = (x: number, y: number, r: number) => (
    <path key={`${x}-${y}`} d={`M${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`} fill="#fff" stroke="#a78bfa" strokeWidth={0.8} />
  );
  return (
    <g>
      <defs>
        <linearGradient id={g('ice')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5f3ff" />
          <stop offset="0.5" stopColor="#c4b5fd" />
          <stop offset="1" stopColor="#67e8f9" />
        </linearGradient>
      </defs>
      {crystal(14, 88, 9, 54, 'l')}
      {crystal(86, 88, 9, 54, 'r')}
      {crystal(30, 88, 9, 40, 'ml')}
      {crystal(70, 88, 9, 40, 'mr')}
      {crystal(50, 88, 15, 82, 'c')}
      {glint(22, 24, 4)}
      {glint(80, 30, 3.5)}
      {glint(58, 12, 4.5)}
      <Window x={45} y={44} w={10} line={L} fill="#ecfeff" />
      <Door fill="#a5f3fc" line="#0e7490" />
    </g>
  );
}

/** 5. Звёздный замок: ночные синие стены, звёзды на шпилях, месяц над башней. */
function StarCastle({ g }: { g: (n: string) => string }) {
  const L = '#1e1b4b';
  const star = (x: number, y: number, r: number) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI * i) / 5 - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
    return <polygon key={`${x}-${y}`} points={pts} fill="#fde047" stroke="#ca8a04" strokeWidth={1.2} strokeLinejoin="round" />;
  };
  const tower = (x: number) => (
    <g key={x}>
      <Ink d={`M${x} 42 H ${x + 18} V 88 H ${x} Z`} fill={`url(#${g('night')})`} line={L} />
      <Ink d={`M${x - 3} 43 L ${x + 9} 18 L ${x + 21} 43 Z`} fill="#312e81" line={L} />
      {star(x + 9, 15, 5)}
      <Window x={x + 5} y={56} line={L} fill="#fde68a" />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={g('night')} x1="0" x2="1">
          <stop offset="0" stopColor="#818cf8" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
      <path d="M68 6 a9 9 0 1 0 9 12 a7 7 0 1 1 -9 -12 Z" fill="#fde68a" stroke="#ca8a04" strokeWidth={1.2} />
      {tower(6)}
      {tower(76)}
      <Ink d="M24 48 V 38 H 31 V 43 H 38 V 38 H 45 V 43 H 55 V 38 H 62 V 43 H 69 V 38 H 76 V 88 H 24 Z" fill={`url(#${g('night')})`} line={L} />
      <Ink d="M38 38 L 50 12 L 62 38 Z" fill="#312e81" line={L} />
      {star(50, 9, 6.5)}
      <Window x={44} y={49} w={12} line={L} fill="#fde68a" />
      {[
        [30, 60],
        [70, 58],
        [33, 78],
        [67, 76],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.3} fill="#fff" opacity={0.9} />
      ))}
      <Door fill="#fbbf24" line="#78350f" />
    </g>
  );
}

/** 6. Слоговая поляна: башни из цветных брусочков-складов, как кубики Зайцева. */
function BlockCastle() {
  const COLORS = ['#fecaca', '#bbf7d0', '#bfdbfe', '#fde68a', '#e9d5ff', '#fbcfe8'];
  const L = '#7c3aed';
  const block = (x: number, y: number, w: number, h: number, i: number) => (
    <g key={`${x}-${y}`}>
      <Ink d={`M${x + 3} ${y} H ${x + w - 3} Q ${x + w} ${y} ${x + w} ${y + 3} V ${y + h - 3} Q ${x + w} ${y + h} ${x + w - 3} ${y + h} H ${x + 3} Q ${x} ${y + h} ${x} ${y + h - 3} V ${y + 3} Q ${x} ${y} ${x + 3} ${y} Z`} fill={COLORS[i % COLORS.length]} line={L} w={1.6} />
      <path d={`M${x + 3} ${y + 2.5} H ${x + w - 3}`} stroke="#fff" strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
      <circle cx={x + w / 2} cy={y + h / 2 + 0.5} r={1.6} fill={L} opacity={0.35} />
    </g>
  );
  const column = (x: number, top: number, w: number, start: number) => {
    const rows = [];
    for (let y = 88 - 12, i = start; y >= top; y -= 12, i++) rows.push(block(x, y, w, 12, i));
    return rows;
  };
  return (
    <g>
      {column(4, 28, 20, 0)}
      {column(76, 28, 20, 3)}
      {column(26, 40, 48, 2)}
      {block(34, 28, 32, 12, 4)}
      {block(42, 16, 16, 12, 1)}
      <Flag x={50} y={16} fill="#f472b6" line="#be185d" />
      <Flag x={14} y={28} fill="#60a5fa" line="#1d4ed8" />
      <Flag x={86} y={28} fill="#4ade80" line="#15803d" />
      <Door fill="#f59e0b" line="#7c2d12" />
    </g>
  );
}

/** 7. Слова из слогов: башни с крышами, над воротами — слово из трёх плашек, на стене раскрытая книга (без букв). */
function BookCastle({ g }: { g: (n: string) => string }) {
  const L = '#6d28d9';
  const PLATES = ['#fecaca', '#bbf7d0', '#bfdbfe'];
  const tower = (x: number, roof: string, flag: string, flagLine: string) => (
    <g key={x}>
      <Ink d={`M${x} 42 H ${x + 20} V 88 H ${x} Z`} fill={`url(#${g('wall')})`} line={L} />
      <Ink d={`M${x - 3} 43 Q ${x + 10} 37 ${x + 23} 43 L ${x + 10} 14 Z`} fill={roof} line={L} />
      <Flag x={x + 10} y={14} fill={flag} line={flagLine} />
      <Window x={x + 6} y={56} line={L} fill="#fde68a" />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={g('wall')} x1="0" x2="1">
          <stop offset="0" stopColor="#faf5ff" />
          <stop offset="1" stopColor="#ddd6fe" />
        </linearGradient>
      </defs>
      {tower(4, '#f9a8d4', '#facc15', '#a16207')}
      {tower(76, '#fde68a', '#60a5fa', '#1d4ed8')}
      <Ink d="M24 50 V 40 H 31 V 45 H 38 V 40 H 45 V 45 H 55 V 40 H 62 V 45 H 69 V 40 H 76 V 88 H 24 Z" fill={`url(#${g('wall')})`} line={L} />
      {/* Раскрытая книга на стене. */}
      <Ink d="M50 26 Q 39 19 28 24 V 40 Q 39 35 50 41 Z" fill="#fff" line={L} w={1.6} />
      <Ink d="M50 26 Q 61 19 72 24 V 40 Q 61 35 50 41 Z" fill="#fff" line={L} w={1.6} />
      {[28.5, 32.5].map((y) => (
        <g key={y} stroke="#c4b5fd" strokeWidth={1.4} strokeLinecap="round">
          <path d={`M32 ${y} Q 40 ${y - 3} 47 ${y + 1}`} fill="none" />
          <path d={`M53 ${y + 1} Q 60 ${y - 3} 68 ${y}`} fill="none" />
        </g>
      ))}
      <path d="M50 41 V 48 L 47.5 46 L 45 48 V 39" fill="#f43f5e" stroke="#be123c" strokeWidth={1} strokeLinejoin="round" />
      {/* Слово из трёх плашек над воротами — цвета гласных, как у кубиков. */}
      {PLATES.map((fill, i) => (
        <g key={fill}>
          <rect x={27.5 + i * 15.5} y={51} width={14} height={10} rx={3} fill={fill} stroke={L} strokeWidth={1.4} />
          <path d={`M${30 + i * 15.5} 53.3 H ${39 + i * 15.5}`} stroke="#fff" strokeWidth={1.4} strokeLinecap="round" opacity={0.85} />
        </g>
      ))}
      <Door fill="#f59e0b" line="#7c2d12" />
    </g>
  );
}

/** 8. Угадай-поляна: замок-компас — на стене круг с четырьмя цветными стрелками, башенки с часами (без цифр и знаков). */
function CompassCastle({ g }: { g: (n: string) => string }) {
  const L = '#0f766e';
  /** Циферблат без цифр: только точки на четырёх сторонах и две стрелки. */
  const clock = (cx: number, cy: number) => (
    <g>
      <circle cx={cx} cy={cy} r={6.5} fill="#fffbeb" stroke={L} strokeWidth={1.5} />
      {[0, 90, 180, 270].map((a) => (
        <circle key={a} cx={cx + 4.6 * Math.cos((a * Math.PI) / 180)} cy={cy + 4.6 * Math.sin((a * Math.PI) / 180)} r={0.8} fill={L} />
      ))}
      <path d={`M${cx} ${cy} V ${cy - 4} M${cx} ${cy} L ${cx + 3} ${cy + 1}`} stroke={L} strokeWidth={1.3} strokeLinecap="round" />
    </g>
  );
  const tower = (x: number, roof: string, flag: string, flagLine: string) => (
    <g key={x}>
      <Ink d={`M${x} 42 H ${x + 20} V 88 H ${x} Z`} fill={`url(#${g('wall')})`} line={L} />
      <Ink d={`M${x - 2} 43 Q ${x - 2} 22 ${x + 10} 18 Q ${x + 22} 22 ${x + 22} 43 Z`} fill={roof} line={L} />
      <Flag x={x + 10} y={18} fill={flag} line={flagLine} />
      {clock(x + 10, 58)}
    </g>
  );
  /** Стрелка компаса: треугольник от центра к краю круга, повёрнутый на angle. */
  const point = (angle: number, fill: string) => (
    <path key={angle} d="M50 46 L 46.5 42 L 50 34.5 L 53.5 42 Z" transform={`rotate(${angle} 50 46)`} fill={fill} stroke={L} strokeWidth={1.1} strokeLinejoin="round" />
  );
  return (
    <g>
      <defs>
        <linearGradient id={g('wall')} x1="0" x2="1">
          <stop offset="0" stopColor="#f0fdfa" />
          <stop offset="1" stopColor="#99f6e4" />
        </linearGradient>
      </defs>
      {tower(4, '#fda4af', '#facc15', '#a16207')}
      {tower(76, '#c4b5fd', '#f472b6', '#be185d')}
      <Ink d="M26 88 V 30 H 32 V 25 H 38 V 30 H 46 V 25 H 54 V 30 H 62 V 25 H 68 V 30 H 74 V 88 Z" fill={`url(#${g('wall')})`} line={L} />
      <Flag x={50} y={25} fill="#60a5fa" line="#1d4ed8" />
      {/* Компас: четыре стрелки — вверх, вправо, вниз, влево — как на пульте. */}
      <circle cx={50} cy={46} r={13} fill="#fff" stroke={L} strokeWidth={1.8} />
      <circle cx={50} cy={46} r={10.5} fill="none" stroke="#5eead4" strokeWidth={1.2} strokeDasharray="2 2.2" />
      {point(0, '#f472b6')}
      {point(90, '#60a5fa')}
      {point(180, '#4ade80')}
      {point(270, '#facc15')}
      <circle cx={50} cy={46} r={2} fill="#fff" stroke={L} strokeWidth={1.1} />
      <Door fill="#f59e0b" line="#7c2d12" />
    </g>
  );
}

/** Сердечко с центром (cx, cy) размером r — для карт карточного замка. */
const heartPath = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy + r} C ${cx - r * 1.6} ${cy - r * 0.1} ${cx - r * 0.9} ${cy - r * 1.3} ${cx} ${cy - r * 0.45} C ${cx + r * 0.9} ${cy - r * 1.3} ${cx + r * 1.6} ${cy - r * 0.1} ${cx} ${cy + r} Z`;

/** Пятиконечная звёздочка с центром (cx, cy) радиуса r. */
function starPath(cx: number, cy: number, r: number): string {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const k = i % 2 === 0 ? r : r * 0.45;
    return `${(cx + k * Math.cos(a)).toFixed(1)} ${(cy + k * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join(' L ')} Z`;
}

/**
 * 9. Корзинка карточек: карточный замок по мотивам d9.jpg — домик из карт с сердечками и звёздочками над плетёными
 * воротами, круглые башни в звёздочках с плетёными крышами-конусами и ленточками, по краям стены-карты с корзинками
 * (без букв и цифр).
 */
function CardCastle({ g }: { g: (n: string) => string }) {
  const L = '#9d5b8b';
  const W = '#a16207';
  /** Плетёная поверхность: светлые «прутья» поверх тёплой заливки. */
  const weave = (x: number, y: number, w: number, h: number) => (
    <g opacity={0.55} stroke="#fef3c7" strokeWidth={1}>
      {Array.from({ length: Math.floor(h / 4) }, (_, i) => (
        <path key={i} d={`M${x + 1} ${y + 3 + i * 4} H ${x + w - 1}`} />
      ))}
    </g>
  );
  /** Корзинка с ручкой на стене. */
  const basket = (cx: number, top: number, bow: string) => (
    <g>
      <path d={`M${cx - 6} ${top + 5} C ${cx - 6} ${top - 5} ${cx + 6} ${top - 5} ${cx + 6} ${top + 5}`} fill="none" stroke={W} strokeWidth={1.8} />
      <Ink d={`M${cx - 8} ${top + 4} H ${cx + 8} L ${cx + 6} ${top + 12} H ${cx - 6} Z`} fill="#e7b46a" line={W} w={1.4} />
      <path d={`M${cx - 7} ${top + 7} H ${cx + 7} M${cx - 6.5} ${top + 9.5} H ${cx + 6.5}`} stroke="#fef3c7" strokeWidth={0.9} opacity={0.7} />
      <path d={`M${cx - 8} ${top + 5} H ${cx + 8}`} stroke={bow} strokeWidth={1.6} />
      <circle cx={cx + 5} cy={top + 5} r={1.4} fill={bow} />
    </g>
  );
  /** Карта-стена: светлая карта с сердечком. */
  const card = (x: number, y: number, w: number, h: number, fill: string, mark: 'heart' | 'star') => (
    <g>
      <Ink d={`M${x + 2} ${y} H ${x + w - 2} Q ${x + w} ${y} ${x + w} ${y + 2} V ${y + h} H ${x} V ${y + 2} Q ${x} ${y} ${x + 2} ${y} Z`} fill={fill} line={L} w={1.4} />
      <path d={`M${x + 2} ${y + 2} H ${x + w - 2} V ${y + h - 1} H ${x + 2} Z`} fill="none" stroke="#fff" strokeWidth={0.9} opacity={0.8} />
      {mark === 'heart' ? (
        <path d={heartPath(x + w / 2, y + h / 2, 3.4)} fill="#f472b6" stroke="#be185d" strokeWidth={0.8} />
      ) : (
        <path d={starPath(x + w / 2, y + h / 2, 4)} fill="#facc15" stroke="#a16207" strokeWidth={0.8} strokeLinejoin="round" />
      )}
    </g>
  );
  /** Круглая башня в звёздочках с плетёной крышей-конусом, ленточкой и флажком. */
  const tower = (x: number, ribbon: string, flag: string, flagLine: string) => (
    <g key={x}>
      <Ink d={`M${x} 46 H ${x + 16} V 88 H ${x} Z`} fill={`url(#${g('tower')})`} line={L} w={1.6} />
      {[
        [x + 4.5, 54, '#93c5fd'],
        [x + 11.5, 62, '#c4b5fd'],
        [x + 4.5, 71, '#86efac'],
        [x + 11.5, 80, '#93c5fd'],
      ].map(([cx, cy, fill]) => (
        <path key={`${cx}-${cy}`} d={starPath(cx as number, cy as number, 3.2)} fill={fill as string} stroke="#6366f1" strokeWidth={0.6} strokeLinejoin="round" />
      ))}
      <Ink d={`M${x - 3} 47 L ${x + 8} 20 L ${x + 19} 47 Z`} fill="#e7b46a" line={W} w={1.6} />
      <path d={`M${x + 1} 41 L ${x + 15} 41 M${x + 3} 35 L ${x + 13} 35 M${x + 5} 29 L ${x + 11} 29`} stroke="#fef3c7" strokeWidth={1} opacity={0.7} />
      <path d={`M${x - 1} 44 Q ${x + 8} 40 ${x + 17} 44`} fill="none" stroke={ribbon} strokeWidth={2.4} strokeLinecap="round" />
      <path d={`M${x + 8} 43 l -3 -2.5 v 5 Z M${x + 8} 43 l 3 -2.5 v 5 Z`} fill={ribbon} stroke={L} strokeWidth={0.6} strokeLinejoin="round" />
      <Flag x={x + 8} y={20} fill={flag} line={flagLine} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={g('tower')} x1="0" x2="1">
          <stop offset="0" stopColor="#fffbeb" />
          <stop offset="1" stopColor="#fde7f3" />
        </linearGradient>
      </defs>
      {/* Стены-карты по краям и корзинки на них. */}
      {card(1, 64, 18, 24, '#ede9fe', 'heart')}
      {card(81, 64, 18, 24, '#fce7f3', 'heart')}
      {basket(10, 52, '#86efac')}
      {basket(90, 52, '#c4b5fd')}
      {tower(18, '#fda4af', '#f9a8d4', '#be185d')}
      {tower(66, '#a5b4fc', '#c4b5fd', '#6d28d9')}
      {/* Домик из карт над воротами: две карты «шалашиком», сверху ещё один. */}
      <Ink d="M36 62 L 50 34 L 64 62 Z" fill="#fce7f3" line={L} w={1.6} />
      <path d="M50 34 V 62" stroke={L} strokeWidth={1.2} opacity={0.6} />
      <path d={heartPath(44.5, 52, 3.2)} fill="#f472b6" stroke="#be185d" strokeWidth={0.7} />
      <path d={starPath(55.5, 52, 3.6)} fill="#facc15" stroke="#a16207" strokeWidth={0.7} strokeLinejoin="round" />
      <Ink d="M42 34 H 58 V 37 H 42 Z" fill="#fffbeb" line={L} w={1.2} />
      <Ink d="M43 34 L 50 18 L 57 34 Z" fill="#ede9fe" line={L} w={1.4} />
      <path d={heartPath(50, 28, 2.6)} fill="#f472b6" stroke="#be185d" strokeWidth={0.6} />
      <Flag x={50} y={18} fill="#fcd34d" line="#d97706" />
      {/* Плетёные ворота с зубцами. */}
      <Ink d="M34 88 V 62 H 38 V 59 H 43 V 62 H 47.5 V 59 H 52.5 V 62 H 57 V 59 H 62 V 62 H 66 V 88 Z" fill="#e7b46a" line={W} w={1.6} />
      {weave(34, 62, 32, 26)}
      <Door fill="#c2410c" line="#7c2d12" />
    </g>
  );
}

/** Цвета бусин счётов, как на фоне d12.jpg: красная, оранжевая, жёлтая, зелёная, синяя, фиолетовая (у цифр §4.9 — без оранжевой). */
const BEADS = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#60a5fa', '#c084fc'];
const BEAD_LINES = ['#b91c1c', '#c2410c', '#a16207', '#15803d', '#1d4ed8', '#7e22ce'];

/** Точки на грани кубика, как на игральной кости (без цифр). */
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
};

/**
 * 10. Счётная поляна: замок из счётов по мотивам фона d12.jpg — башни из деревянных кубиков с точками
 * и колечек-бусин, над воротами рамка-счёты, вокруг двери радужная арка из бусин. Без цифр и букв.
 */
function AbacusCastle({ g }: { g: (n: string) => string }) {
  const W = '#92400e';
  const cube = (x: number, y: number, pips: number) => (
    <g key={`${x}-${y}`}>
      <Ink d={`M${x + 2.5} ${y} H ${x + 15.5} Q ${x + 18} ${y} ${x + 18} ${y + 2.5} V ${y + 12.5} Q ${x + 18} ${y + 15} ${x + 15.5} ${y + 15} H ${x + 2.5} Q ${x} ${y + 15} ${x} ${y + 12.5} V ${y + 2.5} Q ${x} ${y} ${x + 2.5} ${y} Z`} fill={`url(#${g('wood')})`} line={W} w={1.4} />
      {PIPS[pips].map(([dx, dy]) => (
        <circle key={`${dx}-${dy}`} cx={x + 9 + dx * 4.2} cy={y + 7.5 + dy * 3.8} r={1.5} fill="#78350f" />
      ))}
    </g>
  );
  /** Колечко-бусина на стержне башни. */
  const ring = (cx: number, cy: number, w: number, i: number) => (
    <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={w / 2} ry={2.8} fill={BEADS[i % BEADS.length]} stroke={BEAD_LINES[i % BEADS.length]} strokeWidth={1.1} />
  );
  const tower = (x: number, pips: number[], first: number) => (
    <g key={x}>
      {pips.map((p, i) => cube(x, 73 - i * 15, p))}
      <path d={`M${x + 9} ${28 - 6} V ${73 - (pips.length - 1) * 15}`} stroke={W} strokeWidth={1.8} strokeLinecap="round" />
      {[0, 1, 2].map((i) => ring(x + 9, 40 - i * 5, 16 - i * 3, first + i))}
      <circle cx={x + 9} cy={22} r={4.2} fill={BEADS[(first + 3) % BEADS.length]} stroke={BEAD_LINES[(first + 3) % BEADS.length]} strokeWidth={1.2} />
      <circle cx={x + 7.6} cy={20.6} r={1.2} fill="#fff" opacity={0.8} />
    </g>
  );
  /** Бусины по полукругу вокруг двери. */
  const archBeads = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI - (i * Math.PI) / 8;
    return { x: 50 + 14 * Math.cos(a), y: 76 - 14 * Math.sin(a), i };
  });
  return (
    <g>
      <defs>
        <linearGradient id={g('wood')} x1="0" x2="1">
          <stop offset="0" stopColor="#fde7c2" />
          <stop offset="1" stopColor="#e9b97a" />
        </linearGradient>
      </defs>
      {tower(2, [3, 2, 1], 0)}
      {tower(80, [1, 2, 3], 3)}
      {/* Рамка-счёты над воротами: четыре стержня с разноцветными бусинами. */}
      <Ink d="M30 20 H 70 V 50 H 30 Z" fill="#fff7ed" line={W} w={1.6} />
      <path d="M33 23 H 67 V 47 H 33 Z" fill="#fef3c7" />
      {[27, 33, 39, 45].map((y, row) => (
        <g key={y}>
          <path d={`M33 ${y} H 67`} stroke={W} strokeWidth={1} opacity={0.7} />
          {Array.from({ length: 4 - (row % 2) }, (_, i) => (
            <ellipse key={i} cx={37 + i * 5.2} cy={y} rx={2.6} ry={2.3} fill={BEADS[(row + i) % BEADS.length]} stroke={BEAD_LINES[(row + i) % BEADS.length]} strokeWidth={0.8} />
          ))}
        </g>
      ))}
      <path d="M28 20 H 72 M28 50 H 72" stroke={W} strokeWidth={3.2} strokeLinecap="round" />
      {/* Бусины-шарики на макушке рамки. */}
      {[
        [38, 15, 0],
        [44, 12, 1],
        [50, 11, 2],
        [56, 12, 3],
        [62, 15, 4],
      ].map(([x, y, i]) => (
        <circle key={x} cx={x} cy={y} r={3.2} fill={BEADS[i]} stroke={BEAD_LINES[i]} strokeWidth={1} />
      ))}
      <circle cx={50} cy={5} r={3.4} fill={BEADS[5]} stroke={BEAD_LINES[5]} strokeWidth={1} />
      <path d="M50 8.4 V 11" stroke={W} strokeWidth={1.4} />
      {/* Ворота: красный кирпичик-арка, вокруг двери радужные бусины. */}
      <Ink d="M28 88 V 52 H 72 V 88 H 64 V 76 A 14 14 0 0 0 36 76 V 88 Z" fill="#fb7185" line="#9f1239" w={1.6} />
      <path d="M31 56 H 69" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
      {archBeads.map(({ x, y, i }) => (
        <circle key={i} cx={x} cy={y} r={3.4} fill={BEADS[i % BEADS.length]} stroke={BEAD_LINES[i % BEADS.length]} strokeWidth={1} />
      ))}
      {cube(23, 73, 2)}
      {cube(59, 73, 2)}
      <Door fill="#f59e0b" line="#7c2d12" />
    </g>
  );
}

/** Цвета ступенек-кубиков замка района 11 — как бусины-цифры районов 10–11 (1 красная … 5 синяя). */
const STEP_FILLS = ['#f87171', '#facc15', '#4ade80', '#c084fc', '#60a5fa'];
const STEP_LINES = ['#b91c1c', '#a16207', '#15803d', '#7e22ce', '#1d4ed8'];

/**
 * 11. Шагомер: башни-линейки с делениями (длинные и короткие чёрточки), над воротами лесенка из пяти
 * разноцветных ступенек со следами копытец, на башнях и на макушке флажки. Без цифр и букв.
 */
function StepCastle({ g }: { g: (n: string) => string }) {
  const L = '#92400e';
  const V = '#6d28d9';
  /** Башня-линейка: деревянная планка с делениями, крыша-треугольник и флажок. */
  const ruler = (x: number, flag: string, flagLine: string, side: 1 | -1) => {
    const edge = side === 1 ? x + 16 : x;
    return (
      <g key={x}>
        <Ink d={`M${x} 26 H ${x + 16} V 88 H ${x} Z`} fill={`url(#${g('ruler')})`} line={L} w={1.6} />
        {Array.from({ length: 13 }, (_, i) => {
          const y = 31 + i * 4.5;
          const len = i % 2 === 0 ? 7 : 4;
          return <path key={i} d={`M${edge} ${y} H ${edge - side * len}`} stroke={L} strokeWidth={1.3} strokeLinecap="round" />;
        })}
        <path d={`M${x + 3} 28 V 86`} stroke="#fff" strokeWidth={1.4} opacity={0.5} strokeLinecap="round" />
        <Ink d={`M${x - 2.5} 27 L ${x + 8} 13 L ${x + 18.5} 27 Z`} fill="#fb923c" line="#9a3412" w={1.4} />
        <Flag x={x + 8} y={13} fill={flag} line={flagLine} />
      </g>
    );
  };
  /** След копытца — подкова из двух дужек. */
  const hoof = (cx: number, cy: number) => (
    <path d={`M${cx - 2.2} ${cy + 1.2} Q ${cx - 2.6} ${cy - 2.2} ${cx} ${cy - 2.2} Q ${cx + 2.6} ${cy - 2.2} ${cx + 2.2} ${cy + 1.2}`} fill="none" stroke="#fff" strokeWidth={1.3} strokeLinecap="round" opacity={0.95} />
  );
  return (
    <g>
      <defs>
        <linearGradient id={g('ruler')} x1="0" x2="1">
          <stop offset="0" stopColor="#fef3c7" />
          <stop offset="1" stopColor="#fbbf24" />
        </linearGradient>
        <linearGradient id={g('keep')} x1="0" x2="1">
          <stop offset="0" stopColor="#f5f3ff" />
          <stop offset="1" stopColor="#ddd6fe" />
        </linearGradient>
      </defs>
      {/* Главная стена с зубцами. */}
      <Ink d="M24 88 V 42 H 30 V 36 H 37 V 42 H 46 V 36 H 54 V 42 H 63 V 36 H 70 V 42 H 76 V 88 Z" fill={`url(#${g('keep')})`} line={V} w={1.6} />
      <Flag x={50} y={36} fill="#facc15" line="#a16207" />
      {/* Лесенка из пяти ступенек: каждая выше на одну, на каждой след копытца. */}
      {STEP_FILLS.map((fill, i) => {
        const x = 28 + i * 8.8;
        const top = 56 - i * 3.4;
        return (
          <g key={fill}>
            <Ink d={`M${x} 62.5 V ${top} H ${x + 8.8} V 62.5 Z`} fill={fill} line={STEP_LINES[i]} w={1.1} />
            {hoof(x + 4.4, top + 3.4)}
          </g>
        );
      })}
      {ruler(6, '#f472b6', '#be185d', 1)}
      {ruler(78, '#60a5fa', '#1d4ed8', -1)}
      <Door fill="#f59e0b" line="#7c2d12" />
    </g>
  );
}

/** Бант из двух петель и узелка над точкой (cx, cy). */
const Bow = ({ cx, cy, r, fill, line }: { cx: number; cy: number; r: number; fill: string; line: string }) => (
  <g>
    <Ink d={`M${cx} ${cy} C ${cx - r * 0.9} ${cy - r * 1.3} ${cx - r * 2} ${cy - r * 0.6} ${cx - r * 1.4} ${cy + r * 0.1} C ${cx - r} ${cy + r * 0.5} ${cx - r * 0.4} ${cy + r * 0.2} ${cx} ${cy} Z`} fill={fill} line={line} w={1.2} />
    <Ink d={`M${cx} ${cy} C ${cx + r * 0.9} ${cy - r * 1.3} ${cx + r * 2} ${cy - r * 0.6} ${cx + r * 1.4} ${cy + r * 0.1} C ${cx + r} ${cy + r * 0.5} ${cx + r * 0.4} ${cy + r * 0.2} ${cx} ${cy} Z`} fill={fill} line={line} w={1.2} />
    <circle cx={cx} cy={cy} r={r * 0.32} fill={fill} stroke={line} strokeWidth={1.2} />
  </g>
);

/**
 * 12. Волшебная коробка: башни из подарочных коробок в горошек и полоску, ленты и банты, верхняя коробка
 * приоткрыта — из неё сыплются искорки (по мотивам d10.jpg; без букв и цифр).
 */
function GiftCastle({ g }: { g: (n: string) => string }) {
  const L = '#9d5b8f';
  /** Коробка с крышкой и вертикальной лентой; pattern — горошек или полоски. */
  const box = (x: number, y: number, w: number, h: number, fill: string, ribbon: string, pattern: 'dots' | 'stripes', key: string) => (
    <g key={key}>
      <Ink d={`M${x} ${y + 4} H ${x + w} V ${y + h} H ${x} Z`} fill={fill} line={L} w={1.4} />
      <rect x={x} y={y + 4} width={w} height={h - 4} fill={`url(#${g(pattern)})`} />
      <Ink d={`M${x - 1.5} ${y} H ${x + w + 1.5} V ${y + 5} H ${x - 1.5} Z`} fill={fill} line={L} w={1.2} />
      <path d={`M${x + w / 2 - 2.5} ${y} H ${x + w / 2 + 2.5} V ${y + h} H ${x + w / 2 - 2.5} Z`} fill={ribbon} stroke={L} strokeWidth={0.8} />
    </g>
  );
  return (
    <g>
      <defs>
        <pattern id={g('dots')} width={6} height={6} patternUnits="userSpaceOnUse">
          <circle cx={3} cy={3} r={1.1} fill="#fff" opacity={0.75} />
        </pattern>
        <pattern id={g('stripes')} width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
          <rect width={2.2} height={5} fill="#fff" opacity={0.55} />
        </pattern>
      </defs>
      {/* Боковые башни-коробки. */}
      {box(4, 58, 24, 30, '#bae6fd', '#f9a8d4', 'stripes', 'l')}
      <Bow cx={16} cy={58} r={6} fill="#c4b5fd" line="#6d28d9" />
      {box(72, 50, 24, 38, '#fde68a', '#c4b5fd', 'dots', 'r')}
      <Bow cx={84} cy={50} r={6} fill="#f9a8d4" line="#be185d" />
      {/* Главная башня: две коробки друг на друге. */}
      {box(28, 56, 44, 32, '#fbcfe8', '#fde047', 'dots', 'm1')}
      {box(33, 34, 34, 22, '#ddd6fe', '#f9a8d4', 'stripes', 'm2')}
      {/* Верхняя коробка приоткрыта: крышка набок, сияние и искорки. */}
      <ellipse cx={50} cy={22} rx={13} ry={7} fill="#fef9c3" opacity={0.8} />
      {box(40, 18, 20, 16, '#fde68a', '#c084fc', 'dots', 't')}
      <g transform="rotate(-18 52 15)">
        <Ink d="M44 11 H 64 V 16 H 44 Z" fill="#fde68a" line={L} w={1.2} />
        <Bow cx={54} cy={11} r={5} fill="#facc15" line="#a16207" />
      </g>
      {[
        [38, 8],
        [62, 4],
        [47, 2],
        [70, 12],
      ].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 3} L ${x + 0.9} ${y - 0.9} L ${x + 3} ${y} L ${x + 0.9} ${y + 0.9} L ${x} ${y + 3} L ${x - 0.9} ${y + 0.9} L ${x - 3} ${y} L ${x - 0.9} ${y - 0.9} Z`} fill="#fde047" stroke="#ca8a04" strokeWidth={0.6} />
      ))}
      <Door fill="#f472b6" line="#9d174d" />
    </g>
  );
}

/** Цветок-кнопка на башне замка района 13: пять лепестков и кнопка с двумя дырочками. */
const ButtonFlower = ({ cx, cy, r, fill, line }: { cx: number; cy: number; r: number; fill: string; line: string }) => (
  <g>
    {[0, 72, 144, 216, 288].map((a) => (
      <circle
        key={a}
        cx={cx + r * 0.62 * Math.sin((a * Math.PI) / 180)}
        cy={cy - r * 0.62 * Math.cos((a * Math.PI) / 180)}
        r={r * 0.48}
        fill={fill}
        stroke={line}
        strokeWidth={0.9}
      />
    ))}
    <circle cx={cx} cy={cy} r={r * 0.42} fill="#fde68a" stroke={line} strokeWidth={0.9} />
    <circle cx={cx - r * 0.14} cy={cy} r={r * 0.08} fill={line} />
    <circle cx={cx + r * 0.14} cy={cy} r={r * 0.08} fill={line} />
  </g>
);

/** Светофор: столбик и три огонька. */
const TrafficLight = ({ x }: { x: number }) => (
  <g>
    <path d={`M${x} 88 V 62`} stroke="#64748b" strokeWidth={2} strokeLinecap="round" />
    <Ink d={`M${x - 4} 46 H ${x + 4} V 64 H ${x - 4} Z`} fill="#475569" line="#1e293b" w={1.1} />
    <circle cx={x} cy={50} r={2.2} fill="#f87171" />
    <circle cx={x} cy={55} r={2.2} fill="#facc15" />
    <circle cx={x} cy={60} r={2.2} fill="#4ade80" />
  </g>
);

/**
 * 13. Если-поляна: светлые каменные башни с разноцветными колпаками (лиловый, полосатый, зелёный), на башнях
 * цветы-кнопки, по бокам светофоры, перед воротами цветные плитки (по мотивам d11.jpg; без букв и цифр).
 */
function IfCastle({ g }: { g: (n: string) => string }) {
  const L = '#8b6f5a';
  const tower = (x: number, w: number, top: number, cone: string, coneLine: string, band: string, key: string) => (
    <g key={key}>
      <Ink d={`M${x} 88 V ${top} H ${x + w} V 88 Z`} fill={`url(#${g('stone')})`} line={L} w={1.4} />
      <path d={`M${x} 82 H ${x + w} V 88 H ${x} Z`} fill={band} opacity={0.85} />
      <Ink d={`M${x - 2.5} ${top + 1} L ${x + w / 2} ${top - w * 1.1} L ${x + w + 2.5} ${top + 1} Z`} fill={cone} line={coneLine} w={1.3} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={g('stone')} x1="0" x2="1">
          <stop offset="0" stopColor="#fdf6e3" />
          <stop offset="1" stopColor="#eadfc8" />
        </linearGradient>
        <pattern id={g('stripes')} width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width={5} height={5} fill="#f9a8d4" />
          <rect width={2.4} height={5} fill="#fde047" />
        </pattern>
      </defs>
      {/* Стена с зубцами между башнями. */}
      <Ink d="M22 88 V 50 H 27 V 45 H 33 V 50 H 40 V 45 H 46 V 50 H 54 V 45 H 60 V 50 H 67 V 45 H 73 V 50 H 78 V 88 Z" fill={`url(#${g('stone')})`} line={L} w={1.5} />
      {tower(12, 13, 46, '#c4b5fd', '#6d28d9', '#c4b5fd', 'l')}
      {tower(75, 13, 46, '#86efac', '#15803d', '#fdba74', 'r')}
      {/* Главная башня с полосатым колпаком. */}
      <Ink d="M38 50 V 24 H 62 V 50 Z" fill={`url(#${g('stone')})`} line={L} w={1.5} />
      <Ink d="M35 25 L 50 2 L 65 25 Z" fill={`url(#${g('stripes')})`} line="#be185d" w={1.4} />
      <Window x={46} y={29} line={L} />
      <ButtonFlower cx={50} cy={42} r={6} fill="#f87171" line="#b91c1c" />
      <ButtonFlower cx={18.5} cy={62} r={4.5} fill="#f9a8d4" line="#be185d" />
      <ButtonFlower cx={81.5} cy={62} r={4.5} fill="#86efac" line="#15803d" />
      <TrafficLight x={5} />
      <TrafficLight x={95} />
      {/* Цветные плитки перед воротами. */}
      {[
        [28, '#f87171'],
        [34, '#60a5fa'],
        [62, '#60a5fa'],
        [68, '#f87171'],
      ].map(([x, fill]) => (
        <rect key={x} x={Number(x) - 2.5} y={84} width={5} height={3} rx={1} fill={String(fill)} stroke="#fff" strokeWidth={0.6} />
      ))}
      <Door fill="#c08457" line="#7c4a2d" />
    </g>
  );
}

export const CASTLES: Record<number, (props: { g: (n: string) => string }) => ReactNode> = {
  1: CloudCastle,
  2: AppleCastle,
  3: FlowerCastle,
  4: CrystalCastle,
  5: StarCastle,
  6: BlockCastle,
  7: BookCastle,
  8: CompassCastle,
  9: CardCastle,
  10: AbacusCastle,
  11: StepCastle,
  12: GiftCastle,
  13: IfCastle,
};

/** Замок района district (1–13); без района — классический розовый. */
export function Castle({ size, district }: { size: number; district?: number }) {
  const uid = uidOf(useId());
  const g = (n: string) => `castle-${n}-${uid}`;
  const Body = (district && CASTLES[district]) || Classic;
  return (
    <g transform={`scale(${size / 100})`}>
      <Shadow />
      <Body g={g} />
    </g>
  );
}
