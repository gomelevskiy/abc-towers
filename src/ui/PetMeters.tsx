import { useEffect, useState, type CSSProperties } from 'react';
import { STAGES, growth, type Hero, type PetColor } from '../pet/pet';
import { barStart, heartStates } from './fx/meters';
import { PetFigure } from './PetFigure';
import { StarIcon } from './icons';

const HEART = 'M50 88 C 20 66, 4 48, 12 28 C 20 10, 42 12, 50 30 C 58 12, 80 10, 88 28 C 96 48, 80 66, 50 88 Z';

interface HeartsProps {
  value: number;
  /** Было до события: разница анимируется (потрачено уровнем или наполнено едой). */
  from?: number;
  /** Задержка анимации, например пока прилетают звёзды. */
  delayMs?: number;
}

/** Энергия — 5 сердечек, без чисел (§7). */
export function Hearts({ value, from = value, delayMs = 0 }: HeartsProps) {
  return (
    <div className="hearts" style={{ '--delay': `${delayMs}ms` } as CSSProperties} aria-hidden="true">
      {heartStates(value, from).map((state, i) => (
        <svg key={`${i}-${state}-${value}`} className={`heart heart--${state}`} viewBox="0 0 100 100">
          <path d={HEART} />
        </svg>
      ))}
    </div>
  );
}

interface GrowthProps {
  xp: number;
  color: PetColor;
  hero: Hero;
  from?: number;
  delayMs?: number;
}

/** Шкала роста: нынешний этап → полоска → силуэт следующего этапа; на последнем этапе — звезда (§7). */
export function GrowthBar({ xp, color, hero, from = xp, delayMs = 0 }: GrowthProps) {
  const { stage, fill } = growth(xp);
  const next = STAGES[STAGES.indexOf(stage) + 1];
  const [width, setWidth] = useState(() => barStart(from, xp));
  useEffect(() => {
    // Сначала рисуем старую долю, затем CSS-переход тянет полоску к новой.
    const timer = setTimeout(() => setWidth(fill), 30);
    return () => clearTimeout(timer);
  }, [fill]);
  return (
    <div
      className={delayMs > 0 ? 'growth growth--later' : 'growth'}
      style={{ '--delay': `${delayMs}ms` } as CSSProperties}
      aria-hidden="true"
    >
      <PetFigure stage={stage} color={color} hero={hero} size={64} />
      <div className="growth__track">
        <div className="growth__fill" style={{ width: `${Math.round(width * 100)}%` }} />
      </div>
      {next ? <PetFigure stage={next} color={color} hero={hero} size={64} className="growth__next" /> : <StarIcon className="growth__done" />}
    </div>
  );
}
