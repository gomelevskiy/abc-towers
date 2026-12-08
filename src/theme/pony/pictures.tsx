import type { ComponentType } from 'react';
import type { PictureId } from '../../content/alphabet';

function Watermelon() {
  return (
    <g>
      <path d="M8 40 A42 42 0 0 0 92 40 Z" fill="#16a34a" />
      <path d="M15 40 A35 35 0 0 0 85 40 Z" fill="#f87171" />
      {[30, 45, 55, 70].map((x, i) => (
        <ellipse key={x} cx={x} cy={i % 2 ? 58 : 52} rx={2.5} ry={4} fill="#3b1f47" />
      ))}
    </g>
  );
}

function Duck() {
  return (
    <g>
      <ellipse cx={46} cy={66} rx={32} ry={20} fill="#facc15" />
      <circle cx={68} cy={38} r={16} fill="#facc15" />
      <polygon points="82,36 98,41 82,46" fill="#fb923c" />
      <circle cx={72} cy={34} r={3} fill="#3b1f47" />
      <path d="M30 62 Q46 52 56 66" stroke="#eab308" strokeWidth={4} fill="none" />
    </g>
  );
}

function CloudPic() {
  return (
    <g fill="#fff" stroke="#60a5fa" strokeWidth={3}>
      <circle cx={34} cy={58} r={18} />
      <circle cx={56} cy={46} r={22} />
      <circle cx={74} cy={60} r={16} />
      <rect x={30} y={58} width={46} height={18} stroke="none" />
    </g>
  );
}

function Cheese() {
  return (
    <g>
      <path d="M10 70 L90 70 L90 40 L10 56 Z" fill="#fde047" stroke="#ca8a04" strokeWidth={3} strokeLinejoin="round" />
      <path d="M10 56 L90 40 L70 28 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={34} cy={62} r={5} fill="#facc15" />
      <circle cx={60} cy={56} r={6} fill="#facc15" />
      <circle cx={78} cy={64} r={4} fill="#facc15" />
    </g>
  );
}

function Eskimo() {
  return (
    <g>
      <rect x={46} y={66} width={8} height={26} rx={3} fill="#d6a76c" />
      <rect x={30} y={12} width={40} height={58} rx={20} fill="#fbcfe8" />
      <path d="M30 40 V32 a20 20 0 0 1 40 0 V40 Q60 46 50 40 Q40 46 30 40 Z" fill="#7c2d12" />
      <circle cx={42} cy={24} r={3} fill="#fff" />
    </g>
  );
}

function Ball() {
  return (
    <g>
      <circle cx={50} cy={52} r={36} fill="#60a5fa" />
      <path d="M14 52 H86" stroke="#fff" strokeWidth={6} />
      <path d="M50 16 C 30 34, 30 70, 50 88" stroke="#facc15" strokeWidth={6} fill="none" />
      <path d="M50 16 C 70 34, 70 70, 50 88" stroke="#f472b6" strokeWidth={6} fill="none" />
    </g>
  );
}

function Sun() {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={47} y={4} width={6} height={18} rx={3} fill="#f59e0b" transform={`rotate(${i * 45} 50 50)`} />
      ))}
      <circle cx={50} cy={50} r={26} fill="#facc15" />
      <circle cx={42} cy={46} r={3} fill="#3b1f47" />
      <circle cx={58} cy={46} r={3} fill="#3b1f47" />
      <path d="M40 58 Q50 66 60 58" stroke="#3b1f47" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** Хомяк, а не мишка: тело-груша, маленькие низкие ушки, щёки-мешочки, два передних зуба, семечка в лапках. */
function Hamster() {
  return (
    <g>
      <ellipse cx={50} cy={76} rx={34} ry={20} fill="#fdba74" />
      <ellipse cx={50} cy={54} rx={28} ry={28} fill="#fdba74" />
      <circle cx={31} cy={34} r={6} fill="#fdba74" />
      <circle cx={69} cy={34} r={6} fill="#fdba74" />
      <circle cx={31} cy={34} r={3} fill="#fda4af" />
      <circle cx={69} cy={34} r={3} fill="#fda4af" />
      <ellipse cx={24} cy={62} rx={14} ry={12} fill="#fed7aa" />
      <ellipse cx={76} cy={62} rx={14} ry={12} fill="#fed7aa" />
      <ellipse cx={50} cy={80} rx={18} ry={13} fill="#fff7ed" />
      <circle cx={41} cy={48} r={3.5} fill="#3b1f47" />
      <circle cx={59} cy={48} r={3.5} fill="#3b1f47" />
      <ellipse cx={50} cy={56} rx={4} ry={3} fill="#f472b6" />
      <rect x={46.5} y={60} width={3.5} height={6} rx={1} fill="#fff" stroke="#d6d3d1" strokeWidth={0.8} />
      <rect x={50} y={60} width={3.5} height={6} rx={1} fill="#fff" stroke="#d6d3d1" strokeWidth={0.8} />
      <ellipse cx={50} cy={80} rx={4} ry={7} fill="#44403c" />
      <path d="M50 74 V86" stroke="#e7e5e4" strokeWidth={1.2} />
      <circle cx={43} cy={81} r={4} fill="#fdba74" />
      <circle cx={57} cy={81} r={4} fill="#fdba74" />
    </g>
  );
}

function Balloon() {
  return (
    <g>
      <path d="M50 76 C 46 84, 56 88, 50 96" stroke="#64748b" strokeWidth={2} fill="none" />
      <ellipse cx={50} cy={38} rx={26} ry={32} fill="#f87171" />
      {/* Узелок — треугольник под шаром, остриём вверх к шару. */}
      <polygon points="45,76 55,76 50,69" fill="#ef4444" />
      <ellipse cx={40} cy={26} rx={6} ry={10} fill="#fecaca" />
    </g>
  );
}

function Moon() {
  return (
    <g>
      <path d="M62 10 A40 40 0 1 0 90 66 A32 32 0 1 1 62 10 Z" fill="#fde047" stroke="#eab308" strokeWidth={3} />
      <circle cx={40} cy={62} r={4} fill="#facc15" />
      <circle cx={30} cy={44} r={3} fill="#facc15" />
    </g>
  );
}

function Note() {
  return (
    <g fill="#7c3aed">
      <ellipse cx={32} cy={76} rx={14} ry={10} transform="rotate(-20 32 76)" />
      <ellipse cx={72} cy={66} rx={14} ry={10} transform="rotate(-20 72 66)" />
      <rect x={42} y={18} width={6} height={58} />
      <rect x={82} y={8} width={6} height={58} />
      <polygon points="42,18 88,8 88,22 42,32" />
    </g>
  );
}

function Fish() {
  return (
    <g>
      <polygon points="14,30 34,50 14,70" fill="#fb923c" />
      <ellipse cx={56} cy={50} rx={32} ry={22} fill="#fdba74" />
      <path d="M48 34 Q56 50 48 66" stroke="#fb923c" strokeWidth={4} fill="none" />
      <circle cx={74} cy={44} r={4} fill="#3b1f47" />
    </g>
  );
}

function Cat() {
  return (
    <g>
      <polygon points="22,40 26,10 46,30" fill="#9ca3af" />
      <polygon points="78,40 74,10 54,30" fill="#9ca3af" />
      <circle cx={50} cy={52} r={32} fill="#9ca3af" />
      <circle cx={38} cy={48} r={4} fill="#3b1f47" />
      <circle cx={62} cy={48} r={4} fill="#3b1f47" />
      <polygon points="46,58 54,58 50,63" fill="#f472b6" />
      {/* Усы выходят за голову — так кот не похож на круглую мордочку без усов. */}
      <path d="M6 56 L36 61 M6 70 L36 66 M94 56 L64 61 M94 70 L64 66" stroke="#4b5563" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

function Cake() {
  return (
    <g>
      <rect x={14} y={50} width={72} height={36} rx={6} fill="#fbcfe8" />
      <rect x={14} y={50} width={72} height={10} rx={5} fill="#fff" />
      <rect x={24} y={30} width={52} height={22} rx={5} fill="#f9a8d4" />
      <rect x={47} y={12} width={6} height={18} rx={2} fill="#60a5fa" />
      <ellipse cx={50} cy={10} rx={4} ry={6} fill="#f59e0b" />
      <circle cx={30} cy={70} r={4} fill="#ef4444" />
      <circle cx={50} cy={72} r={4} fill="#ef4444" />
      <circle cx={70} cy={70} r={4} fill="#ef4444" />
    </g>
  );
}

function Needle() {
  return (
    <g>
      <path d="M28 75 L80 18" stroke="#94a3b8" strokeWidth={6} />
      <circle cx={80} cy={18} r={3} fill="#94a3b8" />
      {/* Острый кончик иглы. */}
      <polygon points="30.2,77 25.8,73 14,91" fill="#94a3b8" />
      <ellipse cx={76} cy={22} rx={3} ry={6} transform="rotate(42 76 22)" fill="#fff" />
      <path d="M76 22 C 92 40, 60 56, 74 76 S 60 92, 46 86" stroke="#f472b6" strokeWidth={3} fill="none" />
    </g>
  );
}

/** «Мама»: высокая мама и малыш у неё в объятиях, на фоне сердечка. Своя картинка, без текста и мелких деталей. */
function Mama() {
  return (
    <g>
      <path
        d="M50 94 C 18 74, 4 54, 10 34 C 16 16, 40 12, 50 30 C 60 12, 84 16, 90 34 C 96 54, 82 74, 50 94 Z"
        fill="#fce7f3"
        stroke="#f9a8d4"
        strokeWidth={3}
      />
      {/* Мама: крупная голова с волосами и длинное платье. */}
      <path d="M12 94 C 12 64, 24 50, 38 50 C 52 50, 62 64, 62 94 Z" fill="#c084fc" />
      <circle cx={38} cy={30} r={17} fill="#fde68a" />
      <path d="M20 32 C 16 8, 60 6, 56 32 C 52 20, 28 18, 20 32 Z" fill="#a16207" />
      {/* Малыш: поменьше и ниже, голова у мамы на плече. */}
      <path d="M52 94 C 52 76, 60 68, 72 68 C 84 68, 92 76, 92 94 Z" fill="#60a5fa" />
      <circle cx={72} cy={55} r={12} fill="#fde68a" />
      <path d="M60 55 C 58 42, 86 42, 84 55 C 80 49, 66 49, 60 55 Z" fill="#92400e" />
      <path d="M52 66 C 58 74, 64 76, 70 72" stroke="#fde68a" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** Лиса: рыжая мордочка с острыми ушами и белыми щёчками. */
function Fox() {
  return (
    <g>
      <polygon points="16,12 42,34 22,50" fill="#f97316" />
      <polygon points="84,12 58,34 78,50" fill="#f97316" />
      <polygon points="21,22 34,34 25,42" fill="#7c2d12" />
      <polygon points="79,22 66,34 75,42" fill="#7c2d12" />
      <path d="M14 40 Q 50 20 86 40 Q 80 68 50 90 Q 20 68 14 40 Z" fill="#fb923c" />
      <path d="M14 40 Q 30 64 50 90 Q 36 72 34 60 Q 24 58 14 40 Z" fill="#fff" />
      <path d="M86 40 Q 70 64 50 90 Q 64 72 66 60 Q 76 58 86 40 Z" fill="#fff" />
      <circle cx={38} cy={50} r={4} fill="#3b1f47" />
      <circle cx={62} cy={50} r={4} fill="#3b1f47" />
      <ellipse cx={50} cy={84} rx={5} ry={4} fill="#3b1f47" />
    </g>
  );
}

/** Ладошка (РУКА): четыре пальчика, большой палец в сторону; контур одной линией под заливкой. */
function Hand() {
  const shapes = (
    <>
      {[
        [24, 18],
        [38, 10],
        [52, 12],
        [66, 20],
      ].map(([x, y]) => (
        <rect key={x} x={x} y={y} width={13} height={50} rx={6.5} />
      ))}
      <rect x={22} y={42} width={58} height={46} rx={22} />
      <rect x={16} y={50} width={13} height={32} rx={6.5} transform="rotate(-32 24 78)" />
    </>
  );
  return (
    <g transform="translate(3 0)">
      <g fill="#c2410c" stroke="#c2410c" strokeWidth={6} strokeLinejoin="round">
        {shapes}
      </g>
      <g fill="#fed7aa">{shapes}</g>
      <circle cx={54} cy={66} r={5} fill="#fda4af" opacity={0.8} />
      <path d="M40 76 Q 50 82 62 76" stroke="#ea580c" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.6} />
    </g>
  );
}

/** Мушка (МУХА): милая, большие глазки, прозрачные крылышки, полоски на брюшке. */
function Fly() {
  return (
    <g strokeLinecap="round">
      <path d="M38 74 L 28 86 M50 80 V 94 M62 74 L 72 86" stroke="#334155" strokeWidth={3} fill="none" />
      <ellipse cx={30} cy={46} rx={15} ry={24} transform="rotate(-35 30 46)" fill="#e0f2fe" stroke="#38bdf8" strokeWidth={3} opacity={0.95} />
      <ellipse cx={70} cy={46} rx={15} ry={24} transform="rotate(35 70 46)" fill="#e0f2fe" stroke="#38bdf8" strokeWidth={3} opacity={0.95} />
      <ellipse cx={50} cy={64} rx={18} ry={20} fill="#64748b" stroke="#1e293b" strokeWidth={3} />
      <path d="M35 60 Q 50 66 65 60 M36 72 Q 50 78 64 72" stroke="#94a3b8" strokeWidth={4} fill="none" />
      <circle cx={50} cy={34} r={17} fill="#475569" stroke="#1e293b" strokeWidth={3} />
      <circle cx={42} cy={31} r={7} fill="#fff" />
      <circle cx={58} cy={31} r={7} fill="#fff" />
      <circle cx={43} cy={32} r={3.5} fill="#1e1b4b" />
      <circle cx={59} cy={32} r={3.5} fill="#1e1b4b" />
      <circle cx={36} cy={41} r={3} fill="#f9a8d4" />
      <circle cx={64} cy={41} r={3} fill="#f9a8d4" />
      <path d="M44 42 Q 50 47 56 42" stroke="#fff" strokeWidth={2.5} fill="none" />
    </g>
  );
}

/** Один шарик связки — тот же рисунок, что у буквы Ш, только меньше. */
function OneBalloon({ cx, cy, fill, knot }: { cx: number; cy: number; fill: string; knot: string }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={17} ry={21} fill={fill} stroke={knot} strokeWidth={2.5} />
      <polygon points={`${cx - 4},${cy + 26} ${cx + 4},${cy + 26} ${cx},${cy + 20}`} fill={knot} />
      <ellipse cx={cx - 6} cy={cy - 8} rx={4} ry={7} fill="#fff" opacity={0.6} />
    </g>
  );
}

/** Шары (ШАРЫ): связка из трёх шариков, ниточки сходятся в бантик. */
function Balloons() {
  const all = [
    { cx: 26, cy: 36, fill: '#60a5fa', knot: '#2563eb' },
    { cx: 74, cy: 36, fill: '#facc15', knot: '#ca8a04' },
    { cx: 50, cy: 26, fill: '#f87171', knot: '#dc2626' },
  ];
  return (
    <g>
      {all.map((b) => (
        <path key={b.cx} d={`M${b.cx} ${b.cy + 26} Q ${(b.cx + 50) / 2} ${b.cy + 46} 50 86`} stroke="#64748b" strokeWidth={2} fill="none" />
      ))}
      {all.map((b) => (
        <OneBalloon key={b.cx} {...b} />
      ))}
      <path d="M50 86 L 40 80 L 40 92 Z M50 86 L 60 80 L 60 92 Z" fill="#f472b6" stroke="#be185d" strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={50} cy={86} r={3} fill="#be185d" />
    </g>
  );
}

/** Малина (МАЛИНА): ягода из кружочков-зёрнышек и зелёные листики сверху. */
function Raspberry() {
  const grains = [
    [38, 40], [52, 38], [66, 42],
    [32, 54], [46, 53], [60, 53], [72, 56],
    [38, 67], [52, 67], [66, 68],
    [45, 80], [59, 80],
  ];
  return (
    <g>
      <path d="M50 92 C 26 86, 18 56, 28 38 C 36 26, 64 26, 72 38 C 84 56, 74 86, 50 92 Z" fill="#9f1239" />
      {grains.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={8.5} fill="#e11d48" stroke="#9f1239" strokeWidth={2} />
          <circle cx={x - 2.5} cy={y - 3} r={2.2} fill="#fff" opacity={0.7} />
        </g>
      ))}
      <g fill="#4ade80" stroke="#15803d" strokeWidth={2} strokeLinejoin="round">
        <path d="M50 30 C 40 30, 30 24, 26 16 C 36 14, 46 20, 50 30 Z" />
        <path d="M50 30 C 60 30, 70 24, 74 16 C 64 14, 54 20, 50 30 Z" />
        <path d="M50 30 C 46 22, 46 14, 50 8 C 54 14, 54 22, 50 30 Z" />
      </g>
    </g>
  );
}

/** Машинка (МАШИНА): красная, с окошками, фарой и колёсами. */
function Car() {
  return (
    <g strokeLinejoin="round">
      <path
        d="M8 68 V 56 Q 8 48 16 48 H 30 L 40 30 H 66 L 78 48 H 86 Q 94 48 94 56 V 68 Q 94 72 90 72 H 12 Q 8 72 8 68 Z"
        fill="#ef4444"
        stroke="#991b1b"
        strokeWidth={3}
      />
      <polygon points="43,35 52,35 52,47 35,47" fill="#bae6fd" stroke="#991b1b" strokeWidth={2.5} />
      <polygon points="56,35 64,35 73,47 56,47" fill="#bae6fd" stroke="#991b1b" strokeWidth={2.5} />
      <path d="M44 38 L 48 38" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
      <rect x={52} y={54} width={9} height={3.5} rx={1.75} fill="#991b1b" />
      <ellipse cx={90} cy={58} rx={3.5} ry={4.5} fill="#fde047" stroke="#991b1b" strokeWidth={1.5} />
      {[28, 74].map((x) => (
        <g key={x}>
          <circle cx={x} cy={74} r={11} fill="#1f2937" />
          <circle cx={x} cy={74} r={4.5} fill="#cbd5e1" />
        </g>
      ))}
    </g>
  );
}

/** Сорока (СОРОКА): чёрная головка и спинка, белое брюшко, длинный синеватый хвост. */
function Magpie() {
  return (
    <g strokeLinejoin="round">
      <polygon points="64,58 98,78 92,90 60,68" fill="#1e40af" stroke="#0f172a" strokeWidth={2.5} />
      <path d="M44 72 L 42 88 M56 72 L 56 88" stroke="#334155" strokeWidth={3} strokeLinecap="round" />
      <path d="M38 88 H 46 M52 88 H 60" stroke="#334155" strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={50} cy={56} rx={26} ry={19} fill="#1f2937" stroke="#0f172a" strokeWidth={2.5} />
      <ellipse cx={44} cy={62} rx={17} ry={11} fill="#fff" />
      <ellipse cx={60} cy={50} rx={17} ry={10} transform="rotate(-15 60 50)" fill="#1e3a8a" stroke="#0f172a" strokeWidth={2} />
      <path d="M50 52 Q 60 48 72 46" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
      <circle cx={30} cy={36} r={15} fill="#1f2937" stroke="#0f172a" strokeWidth={2.5} />
      <polygon points="17,33 3,38 17,42" fill="#475569" stroke="#0f172a" strokeWidth={1.5} />
      <circle cx={26} cy={33} r={5} fill="#fff" />
      <circle cx={25} cy={33} r={2.5} fill="#0f172a" />
      <circle cx={33} cy={42} r={2.5} fill="#f9a8d4" />
    </g>
  );
}

export const PICTURES: Record<PictureId, ComponentType> = {
  watermelon: Watermelon,
  duck: Duck,
  cloud: CloudPic,
  cheese: Cheese,
  eskimo: Eskimo,
  ball: Ball,
  sun: Sun,
  hamster: Hamster,
  balloon: Balloon,
  moon: Moon,
  note: Note,
  fish: Fish,
  cat: Cat,
  cake: Cake,
  needle: Needle,
  mama: Mama,
  fox: Fox,
  hand: Hand,
  fly: Fly,
  balloons: Balloons,
  raspberry: Raspberry,
  car: Car,
  magpie: Magpie,
};
