import type { Cell, Item, Level } from './types';
import { manhattan } from './grid';
import { basketsOf, colorsOf, hasArch, hasKey, letterSequence, numbersOf, orderWanted, syllablesOf } from './tasks';

/** Что ещё нужно уровню при уже собранных предметах — для отсечений в решателе. */
export interface Need {
  /** Предмет на клетке сорвёт задание при любом продолжении — клетка по сути стена. */
  wall(item: Item): boolean;
  /** Предмет может пригодиться дальше. */
  useful(item: Item): boolean;
  /** Нижняя оценка шагов от from до замка через достижимые полезные предметы; Infinity — не выйдет. */
  bound(from: Cell, reachable: readonly Item[]): number;
}

/**
 * Оценка для заданий «собери по порядку» (слово, узор): цепочка по оставшимся элементам,
 * лучшая сумма manhattan. Предметы можно «переиспользовать» — это ослабление, оценка не завышает.
 */
function sequenceBound<T>(
  rest: readonly T[],
  matches: (it: Item, want: T) => boolean,
  castle: Cell,
): (from: Cell, reachable: readonly Item[]) => number {
  return (from, reachable) => {
    let layer: { at: Cell; cost: number }[] = [{ at: from, cost: 0 }];
    for (const want of rest) {
      const next: { at: Cell; cost: number }[] = [];
      for (const it of reachable) {
        if (!matches(it, want)) continue;
        let cost = Infinity;
        for (const p of layer) cost = Math.min(cost, p.cost + manhattan(p.at, it.at));
        next.push({ at: it.at, cost });
      }
      if (next.length === 0) return Infinity;
      layer = next;
    }
    for (const want of new Set(rest)) {
      const wantN = rest.filter((x) => x === want).length;
      const haveN = reachable.filter((it) => matches(it, want)).length;
      if (haveN < wantN) return Infinity;
    }
    return Math.min(...layer.map((p) => p.cost + manhattan(p.at, castle)));
  };
}

function taskNeed(level: Level, got: readonly Item[]): Need {
  const t = level.task;
  const castle = level.castle;
  const direct = (from: Cell) => manhattan(from, castle);
  const via = (from: Cell, it: Item) => manhattan(from, it.at) + manhattan(it.at, castle);
  switch (t.type) {
    case 'reach':
      return { wall: () => false, useful: () => false, bound: direct };
    case 'deliverLetter':
    case 'firstSound':
    case 'countApples': {
      const kind = t.type === 'deliverLetter' ? 'letter' : t.type === 'firstSound' ? 'picture' : 'apple';
      const have = got.filter((i) => i.kind === kind).length;
      const want = t.type === 'countApples' ? t.count - have : have > 0 ? 0 : 1;
      // Чужая буква/картинка или лишнее яблоко сорвут задание при любом продолжении.
      const letter = t.type === 'countApples' ? null : t.letter;
      const fits = (it: Item) =>
        it.kind === kind && (it.kind === 'apple' || ((it.kind === 'letter' || it.kind === 'picture') && it.letter === letter));
      return {
        wall: (it) => it.kind === kind && (!fits(it) || want <= 0),
        useful: (it) => want > 0 && fits(it),
        bound: (from, reachable) => {
          if (want === 0) return direct(from);
          if (reachable.length < want) return Infinity;
          return Math.min(...reachable.map((it) => via(from, it)));
        },
      };
    }
    case 'buildWord':
    case 'syllable': {
      const rest = [...(letterSequence(t) ?? '').slice(got.filter((i) => i.kind === 'letter').length)];
      const isLetter = (it: Item): it is Extract<Item, { kind: 'letter' }> => it.kind === 'letter';
      return {
        wall: (it) => isLetter(it) && !rest.includes(it.letter),
        useful: (it) => isLetter(it) && rest.includes(it.letter),
        bound: sequenceBound(rest, (it, ch) => isLetter(it) && it.letter === ch, castle),
      };
    }
    case 'readWord': {
      const rest = t.syllables.slice(syllablesOf(got).length);
      const isPlate = (it: Item): it is Extract<Item, { kind: 'syllable' }> => it.kind === 'syllable';
      return {
        wall: (it) => isPlate(it) && !rest.includes(it.syllable),
        useful: (it) => isPlate(it) && rest.includes(it.syllable),
        bound: sequenceBound(rest, (it, s) => isPlate(it) && it.syllable === s, castle),
      };
    }
    case 'pattern': {
      const rest = t.colors.slice(colorsOf(got).length);
      const isFlower = (it: Item): it is Extract<Item, { kind: 'flower' }> => it.kind === 'flower';
      return {
        wall: (it) => isFlower(it) && !rest.includes(it.color),
        useful: (it) => isFlower(it) && rest.includes(it.color),
        bound: sequenceBound(rest, (it, c) => isFlower(it) && it.color === c, castle),
      };
    }
    case 'collectInOrder':
    case 'digitOrder': {
      // Ягодки (§4.8) и цифры (§4.9) — одно правило: оставшийся ряд чисел по порядку.
      const { kind, want } = orderWanted(t)!;
      const rest = want.slice(numbersOf(got, kind).length);
      const value = (it: Item): number | null =>
        it.kind === 'berry' && kind === 'berry' ? it.dots : it.kind === 'digit' && kind === 'digit' ? it.n : null;
      return {
        wall: (it) => value(it) !== null && !rest.includes(value(it)!),
        useful: (it) => value(it) !== null && rest.includes(value(it)!),
        bound: sequenceBound(rest, (it, n) => value(it) === n, castle),
      };
    }
    case 'compare': {
      // Одна корзинка с нужным числом яблок — как одна нужная буква (deliverLetter).
      const want = basketsOf(got).length > 0 ? 0 : 1;
      const fits = (it: Item) => it.kind === 'basket' && it.apples === t.apples;
      return {
        wall: (it) => it.kind === 'basket' && (!fits(it) || want === 0),
        useful: (it) => want > 0 && fits(it),
        bound: (from, reachable) => (want === 0 ? direct(from) : reachable.length === 0 ? Infinity : Math.min(...reachable.map((it) => via(from, it)))),
      };
    }
  }
}

/**
 * Задание плюс обязательные точки: ключ у закрытых ворот (§4.2) и арка (§4.8) — пока не взяты,
 * путь обязан пройти через них. Максимум нижних оценок — тоже нижняя оценка.
 */
export function need(level: Level, got: readonly Item[]): Need {
  const task = taskNeed(level, got);
  const musts: ((it: Item) => boolean)[] = [];
  if (level.locked && !hasKey(got)) musts.push((it) => it.kind === 'key');
  if (hasArch(level.items) && !hasArch(got)) musts.push((it) => it.kind === 'arch');
  if (musts.length === 0) return task;
  const isMust = (it: Item) => musts.some((m) => m(it));
  return {
    wall: task.wall,
    useful: (it) => isMust(it) || task.useful(it),
    bound: (from, reachable) => {
      let best = task.bound(from, reachable.filter((it) => !isMust(it)));
      for (const m of musts) {
        const points = reachable.filter(m);
        if (points.length === 0) return Infinity;
        best = Math.max(best, Math.min(...points.map((p) => manhattan(from, p.at) + manhattan(p.at, level.castle))));
      }
      return best;
    },
  };
}
