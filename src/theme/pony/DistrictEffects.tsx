import type { CSSProperties } from 'react';
import { districtEffect } from './districtScenes';

const COUNT = { rainbow: 0, birds: 3, petals: 11, snow: 22, stars: 14, sparkles: 13, sun: 0, rain: 22 };

/** Слой над фоном замка. Позиции фиксированы, чтобы при игре анимация не перезапускалась. */
export function DistrictEffects({ district }: { district: number }) {
  const effect = districtEffect(district);
  if (!effect) return null;
  return (
    <div className={`district-effect district-effect--${effect}`} aria-hidden="true">
      {Array.from({ length: COUNT[effect] }, (_, i) => (
        <span key={i} style={{
          '--x': `${3 + ((i * 47 + 13) % 93)}%`,
          '--y': `${8 + ((i * 19 + 7) % 49)}%`,
          '--size': `${3 + (i * 3) % 7}px`,
          '--lag': `-${(i * 7 % 23) * 0.63}s`,
          '--beat': `${5 + i % 8}s`,
        } as CSSProperties} />
      ))}
    </div>
  );
}
