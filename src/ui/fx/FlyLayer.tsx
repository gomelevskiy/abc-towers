import type { CSSProperties } from 'react';
import type { Item } from '../../core/types';
import { plateFill } from '../../theme/pony/Plate';
import { ItemIcon } from '../ItemIcon';
import type { Point } from './geometry';

/** Подобранный предмет летит с поля в клеточку значка (§4) — вместо голоса и «поп». */
export interface Flight {
  id: number;
  item: Item;
  from: Point;
  to: Point;
  /** Слог, в который съезжаются буквы перед полётом (§4.5); null — обычный полёт. */
  merge: string | null;
}

/** Буквы слога съезжаются в плашку, плашка вспыхивает искрами и летит на значок. */
function Merge({ syllable }: { syllable: string }) {
  return (
    <span className="flyer__merge" style={{ '--plate': plateFill(syllable) } as CSSProperties}>
      <span className="flyer__half flyer__half--left">{syllable.slice(0, 1)}</span>
      <span className="flyer__half flyer__half--right">{syllable.slice(1)}</span>
    </span>
  );
}

export function FlyLayer({ flights }: { flights: readonly Flight[] }) {
  return (
    <>
      {flights.map((f) => (
        <div
          key={f.id}
          className={f.merge ? 'flyer flyer--merge' : 'flyer'}
          aria-hidden="true"
          style={{ left: f.from.x, top: f.from.y, '--dx': `${f.to.x - f.from.x}px`, '--dy': `${f.to.y - f.from.y}px` } as CSSProperties}
        >
          {f.merge ? (
            <Merge syllable={f.merge} />
          ) : (
            <span className="flyer__item">
              <ItemIcon item={f.item} />
            </span>
          )}
          {[1, 2, 3].map((n) => (
            <span key={n} className={`flyer__spark flyer__spark--${n}`}>
              ✦
            </span>
          ))}
        </div>
      ))}
    </>
  );
}
