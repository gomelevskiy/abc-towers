import type { Item } from '../../core/types';
import { letterInfo } from '../../content/alphabet';
import { PICTURES } from './pictures';
import { PictureArt } from './PictureArt';

type GladeItem = Extract<Item, { kind: 'letter' | 'picture' }>;

/** Цветочки по краю полянки. */
const PETALS = [
  [16, 34, '#f9a8d4'],
  [84, 32, '#c4b5fd'],
  [18, 72, '#fde68a'],
  [82, 74, '#f9a8d4'],
] as const;

/** Полянка с буквой и картинкой (или одной картинкой). */
export function Glade({ item, size }: { item: GladeItem; size: number }) {
  const Pic = PICTURES[letterInfo(item.letter).picture];
  return (
    <g transform={`scale(${size / 100})`}>
      <ellipse cx={50} cy={54} rx={44} ry={40} fill="#86c96b" opacity={0.55} />
      <ellipse cx={50} cy={50} rx={43} ry={40} fill="#fffbe8" stroke="#e7c35a" strokeWidth={3} />
      <ellipse cx={50} cy={46} rx={34} ry={28} fill="#fff" opacity={0.6} />
      {PETALS.map(([x, y, c]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={4.5} fill={c} stroke="#fff" strokeWidth={1.4} />
          <circle cx={x} cy={y} r={1.6} fill="#f59e0b" />
        </g>
      ))}
      {item.kind === 'letter' ? (
        <>
          <text
            className="glade__letter"
            x={36}
            y={65}
            textAnchor="middle"
            fontSize={44}
            fontWeight={800}
            fill="#6d28d9"
            stroke="#fff"
            strokeWidth={5}
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            {item.letter}
          </text>
          <g className="glade__pic">
            <g transform="translate(54 32) scale(0.36)">
              <PictureArt>
                <Pic />
              </PictureArt>
            </g>
          </g>
        </>
      ) : (
        <g className="glade__pic">
          <g transform="translate(20 20) scale(0.6)">
            <PictureArt>
              <Pic />
            </PictureArt>
          </g>
        </g>
      )}
    </g>
  );
}
