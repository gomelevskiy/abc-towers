import type { PictureId } from '../content/alphabet';
import { SHADOW_PICTURES } from './categories';
import { pick, sample, shuffle, type Rand } from './rng';

/** Тени (§7.1): крупная тень и цветные картинки на выбор. */

export interface ShadowTask {
  target: PictureId;
  options: PictureId[];
}

export const SHADOW_TASKS = 6;
export const SHADOW_HINT = 'Какая картинка подходит к тени?';

/** В первых трёх заданиях 3 варианта, дальше 4. */
export const shadowOptionsCount = (i: number): number => (i < 3 ? 3 : 4);

/** Раунд: цели не повторяются, варианты соседних заданий не пересекаются. */
export function shadowRound(rand: Rand): ShadowTask[] {
  const tasks: ShadowTask[] = [];
  const used = new Set<PictureId>();
  let prev: PictureId[] = [];
  for (let i = 0; i < SHADOW_TASKS; i++) {
    const free = SHADOW_PICTURES.filter((id) => !prev.includes(id));
    const target = pick(free.filter((id) => !used.has(id)), rand);
    const others = sample(free.filter((id) => id !== target), shadowOptionsCount(i) - 1, rand);
    const options = shuffle([target, ...others], rand);
    tasks.push({ target, options });
    used.add(target);
    prev = options;
  }
  return tasks;
}
