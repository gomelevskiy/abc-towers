import type { Dir, Level } from './types';
import { canStep } from './path';
import { collected, run } from './run';
import { checkLevel } from './tasks';
import { solve } from './solver';

/**
 * Сколько первых стрелок образуют допустимую дорожку (не за край, не на препятствие,
 * не по своей клетке, не дальше замка). Остальные пони пройти не сможет.
 */
export function validLength(level: Level, dirs: readonly Dir[]): number {
  for (let i = 0; i < dirs.length; i++) {
    if (!canStep(level, dirs.slice(0, i), dirs[i])) return i;
  }
  return dirs.length;
}

/**
 * Замена стрелки index на d (§4.3). Хвост сохраняется, пока остаётся допустимым,
 * иначе обрезается — cut = true (UI играет «бум»).
 */
export function replaceAt(level: Level, dirs: readonly Dir[], index: number, d: Dir): { dirs: Dir[]; cut: boolean } {
  const next = [...dirs.slice(0, index), d, ...dirs.slice(index + 1)];
  const ok = validLength(level, next);
  return ok === next.length ? { dirs: next, cut: false } : { dirs: next.slice(0, ok), cut: true };
}

/** Дорожка допустима целиком, дошла до замка и выполняет задание. */
export function isSolved(level: Level, dirs: readonly Dir[]): boolean {
  if (validLength(level, dirs) !== dirs.length) return false;
  const events = run(level, dirs);
  return events[events.length - 1].type === 'arrive' && checkLevel(level, collected(events)).ok;
}

/**
 * Неверная стрелка — первая, после которой дорожку уже нельзя довести до правильного решения
 * (или в которую пони не может шагнуть). null — неверной стрелки нет: дорожка решена
 * или её можно просто достроить.
 */
export function wrongArrow(level: Level, dirs: readonly Dir[]): number | null {
  const valid = validLength(level, dirs);
  for (let i = 0; i < dirs.length; i++) {
    if (i >= valid) return i;
    if (solve(level, dirs.slice(0, i + 1)) === null) return i;
  }
  return null;
}

/** Все починки одной заменой: пары (стрелка, направление), после которых дорожка решена. */
export function singleFixes(level: Level, dirs: readonly Dir[]): { index: number; dir: Dir }[] {
  const out: { index: number; dir: Dir }[] = [];
  const all: Dir[] = ['up', 'right', 'down', 'left'];
  dirs.forEach((old, index) => {
    for (const d of all) {
      if (d === old) continue;
      const next = [...dirs.slice(0, index), d, ...dirs.slice(index + 1)];
      if (isSolved(level, next)) out.push({ index, dir: d });
    }
  });
  return out;
}
