import { mix, outlineOf } from './color';

/** Цвет плашки-склада — по гласной, как у кубиков Зайцева (§4.5). */
const PLATE_FILL: Record<string, string> = {
  А: '#fecaca',
  У: '#bbf7d0',
  О: '#bfdbfe',
  Ы: '#fde68a',
  Э: '#e9d5ff',
  И: '#fbcfe8',
};

export const plateFill = (syllable: string): string => PLATE_FILL[syllable.slice(-1)] ?? '#e5e7eb';

/** Плашка-склад на поле: пухлый цветной брусочек со слогом. */
export function Plate({ syllable, size }: { syllable: string; size: number }) {
  const fill = plateFill(syllable);
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={84} rx={38} ry={5} fill="#14532d" opacity={0.15} />
      <rect x={10} y={28} width={80} height={54} rx={14} fill={outlineOf(fill)} opacity={0.55} />
      <rect x={10} y={22} width={80} height={54} rx={14} fill={fill} stroke="#7c3aed" strokeWidth={3} />
      <rect x={17} y={27} width={66} height={9} rx={4.5} fill={mix(fill, '#ffffff', 0.7)} opacity={0.9} />
      <text x={50} y={64} textAnchor="middle" fontSize={34} fontWeight={800} fill="#4c1d95" stroke="#fff" strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">
        {syllable}
      </text>
    </g>
  );
}
