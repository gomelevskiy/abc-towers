import type { PictureId } from '../content/alphabet';
import { CATEGORIES, USABLE_CATEGORIES, type CategoryId } from './categories';
import { pick, sample, shuffle, type Rand } from './rng';

/** «Что лишнее» (§7.1): три картинки одной категории и одна — другой. */

export interface OddTask {
  items: PictureId[];
  /** Индекс лишней картинки в items. */
  odd: number;
  /** Категория трёх похожих. */
  main: CategoryId;
}

export const ODD_TASKS = 6;

/** Три похожие — из большой категории, лишняя — из любой другой (в том числе из маленькой: игрушки, небо). */
export function oddTask(rand: Rand, avoid?: PictureId): OddTask {
  const main = pick(USABLE_CATEGORIES, rand);
  const others = CATEGORIES.filter((c) => c.id !== main.id).flatMap((c) => c.items);
  const odd = pick(others.filter((id) => id !== avoid), rand);
  const items = shuffle([...sample(main.items, 3, rand), odd], rand);
  return { items, odd: items.indexOf(odd), main: main.id };
}

const setKey = (items: readonly PictureId[]) => [...items].sort().join();

/** Раунд: лишняя картинка и весь набор картинок не повторяются подряд. */
export function oddRound(rand: Rand): OddTask[] {
  const tasks: OddTask[] = [];
  for (let i = 0; i < ODD_TASKS; i++) {
    const prev = tasks[i - 1];
    let task = oddTask(rand, prev ? prev.items[prev.odd] : undefined);
    // Лишняя уже другая, значит, и набор другой; проверка — на случай будущих правок.
    for (let k = 0; k < 20 && prev && setKey(task.items) === setKey(prev.items); k++) task = oddTask(rand, prev.items[prev.odd]);
    tasks.push(task);
  }
  return tasks;
}

export function oddHint(task: OddTask): string {
  const label = USABLE_CATEGORIES.find((c) => c.id === task.main)?.notLabel;
  return `Что лишнее? Три картинки похожи, одна — нет.${label ? ` Лишнее — ${label}.` : ''}`;
}
