import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { burst, type Piece } from './burst';

/** Где над экраном вспыхивают салюты (проценты ширины и высоты) и с какой задержкой. */
const SALUTES = [
  { left: 22, top: 26, delay: 250 },
  { left: 78, top: 22, delay: 550 },
  { left: 50, top: 12, delay: 850 },
];

function Pieces({ pieces, extraDelay = 0 }: { pieces: Piece[]; extraDelay?: number }) {
  return (
    <>
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`confetti__piece confetti__piece--${p.shape}`}
          style={
            {
              '--x': p.x,
              '--y': p.y,
              '--r': `${p.rotate}deg`,
              background: p.color,
              animationDelay: `${p.delay + extraDelay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}

/** Сколько живёт конфетти: дольше самого позднего салюта (задержка + длительность). */
const LIFETIME_MS = 2500;

/** Победа (§3.3): конфетти из центра экрана и три салюта сверху. Не мешает нажатиям. */
export function Confetti() {
  const confetti = useMemo(() => burst(70), []);
  const salutes = useMemo(() => SALUTES.map((s) => ({ ...s, sparks: burst(14) })), []);
  const [alive, setAlive] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setAlive(false), LIFETIME_MS);
    return () => clearTimeout(timer);
  }, []);
  if (!alive) return null;
  return (
    <div className="confetti" aria-hidden="true">
      <div className="confetti__origin" style={{ left: '50%', top: '55%' }}>
        <Pieces pieces={confetti} />
      </div>
      {salutes.map((s) => (
        <div key={s.left} className="confetti__origin salute" style={{ left: `${s.left}%`, top: `${s.top}%` }}>
          <Pieces pieces={s.sparks} extraDelay={s.delay} />
        </div>
      ))}
    </div>
  );
}
