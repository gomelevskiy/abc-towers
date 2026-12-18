import { useContext, useEffect, useRef, useState } from 'react';
import type { PonyMood } from '../../theme/pony/Pony';
import { JingleContext } from '../fx/jingles';
import { useFlash } from '../fx/useFlash';

/** Пауза между последним верным ходом и карточкой победы — досмотреть анимацию. */
export const WIN_DELAY_MS = 700;

/** Общее для мини-игр: таймеры (гаснут при уходе), радость пони и победа. */
export function useGameFx() {
  const playJingle = useContext(JingleContext);
  const finishing = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  };
  const [joy, cheer] = useFlash<true>(900);
  const [won, setWon] = useState(false);
  const mood: PonyMood = joy ? 'happy' : 'idle';
  const win = () => {
    if (finishing.current) return;
    finishing.current = true;
    playJingle('game');
    later(WIN_DELAY_MS, () => setWon(true));
  };
  return { later, cheer: () => cheer(true), mood, won, win };
}
