import { useEffect, useState, type CSSProperties } from 'react';
import type { Hero, PetColor, Stage } from '../../pet/pet';
import type { PonyMood } from '../../theme/pony/Pony';
import { PetFigure } from '../PetFigure';

/** wait — ждём (например, пока прилетают звёзды); shake — старый этап дрожит и светится; flash — вспышка; after — новый этап. */
type Phase = 'wait' | 'shake' | 'flash' | 'after';

const SHAKE_MS = 700;
const FLASH_MS = 400;
/** Через сколько после задержки появляется новый этап. */
export const MORPH_SWAP_MS = SHAKE_MS + FLASH_MS;
/** Сколько длится превращение после задержки: дрожь, вспышка и искры вокруг нового этапа. */
export const MORPH_MS = MORPH_SWAP_MS + 900;

const SPARKS = [0, 45, 90, 135, 180, 225, 270, 315];

interface Props {
  from: Stage;
  to: Stage;
  color: PetColor;
  hero: Hero;
  size: number;
  delayMs?: number;
  /** Настроение пони после превращения (и без него). */
  mood?: PonyMood;
}

/** Смена этапа питомца — анимация превращения (§7); если этап тот же, просто питомец. */
export function Morph({ from, to, color, hero, size, delayMs = 0, mood = 'idle' }: Props) {
  const changes = from !== to;
  const [phase, setPhase] = useState<Phase>(changes ? 'wait' : 'after');
  useEffect(() => {
    if (!changes) return;
    const timers = [
      setTimeout(() => setPhase('shake'), delayMs),
      setTimeout(() => setPhase('flash'), delayMs + SHAKE_MS),
      setTimeout(() => setPhase('after'), delayMs + SHAKE_MS + FLASH_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [changes, delayMs]);
  const stage = phase === 'after' ? to : from;
  return (
    <div className={`morph morph--${phase}`} style={{ width: size, height: size }}>
      <PetFigure
        key={stage}
        stage={stage}
        color={color}
        hero={hero}
        size={size}
        mood={phase === 'after' ? mood : 'idle'}
        cracked={stage === 'egg' && phase !== 'wait'}
        className="morph__pet"
      />
      {changes && (phase === 'flash' || phase === 'after') && <span className="morph__flash" />}
      {changes &&
        phase === 'after' &&
        SPARKS.map((a) => (
          <span key={a} className="morph__spark" style={{ '--a': `${a}deg`, '--r': `${size * 0.55}px` } as CSSProperties}>
            ✦
          </span>
        ))}
    </div>
  );
}
