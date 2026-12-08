import type { Color, CompareMode, Item, Level, Task } from './types';

export type Reason =
  | { kind: 'missingLetter'; want: string }
  | { kind: 'wrongLetter'; got: string; want: string }
  | { kind: 'missingPicture'; want: string }
  | { kind: 'wrongPicture'; got: string; want: string }
  | { kind: 'wrongWord'; got: string; want: string }
  | { kind: 'wrongCount'; got: number; want: number }
  | { kind: 'wrongPattern'; want: Color[] }
  | { kind: 'wrongSyllables'; got: string[]; want: string[] }
  | { kind: 'locked' }
  /** Ягодки не по порядку, не все или лишние (§4.8): got — точки собранных ягодок по порядку. */
  | { kind: 'wrongOrder'; got: number[]; want: number }
  /** Путь не прошёл через арку (§4.8). */
  | { kind: 'arch' }
  /** Цифры не по порядку, не все или лишние (§4.9): got — собранные цифры, want — какие нужно; gap — уровень с пропуском. */
  | { kind: 'wrongDigits'; got: number[]; want: number[]; gap: boolean }
  /** Не та корзинка, ни одной или больше одной (§4.9): got — яблоки в пройденных корзинках, want — в нужной. */
  | { kind: 'wrongBasket'; got: number[]; want: number; mode: CompareMode };

export type Verdict = { ok: true } | { ok: false; reason: Reason };

const OK: Verdict = { ok: true };
const fail = (reason: Reason): Verdict => ({ ok: false, reason });

function lettersOf(items: readonly Item[], kind: 'letter' | 'picture'): string[] {
  return items.flatMap((i) => (i.kind === kind ? [i.letter] : []));
}

export function colorsOf(items: readonly Item[]): Color[] {
  return items.flatMap((i) => (i.kind === 'flower' ? [i.color] : []));
}

export function hasKey(items: readonly Item[]): boolean {
  return items.some((i) => i.kind === 'key');
}

export function hasArch(items: readonly Item[]): boolean {
  return items.some((i) => i.kind === 'arch');
}

/** Точки собранных ягодок по порядку. */
export function dotsOf(items: readonly Item[]): number[] {
  return items.flatMap((i) => (i.kind === 'berry' ? [i.dots] : []));
}

/** Нужный порядок ягодок: 1, 2, … count. */
export const dotsWanted = (count: number): number[] => Array.from({ length: count }, (_, i) => i + 1);

/** Цифры, собранные по порядку (§4.9). */
export function digitsOf(items: readonly Item[]): number[] {
  return items.flatMap((i) => (i.kind === 'digit' ? [i.n] : []));
}

/** Яблоки в пройденных корзинках (§4.9). */
export function basketsOf(items: readonly Item[]): number[] {
  return items.flatMap((i) => (i.kind === 'basket' ? [i.apples] : []));
}

/** Какие цифры собрать: весь ряд или, с пропуском, только недостающую. */
export const digitsWanted = (task: { row: readonly number[]; gap?: number }): number[] =>
  task.gap === undefined ? [...task.row] : [task.gap];

/**
 * Задания «собери по порядку числа» (§4.8, §4.9) — одно правило: ягодки 1…count или цифры ряда.
 * kind — какой предмет собирается, want — нужный ряд; null — задание не про такой порядок.
 */
export function orderWanted(task: Task): { kind: 'berry' | 'digit'; want: number[] } | null {
  if (task.type === 'collectInOrder') return { kind: 'berry', want: dotsWanted(task.count) };
  if (task.type === 'digitOrder') return { kind: 'digit', want: digitsWanted(task) };
  return null;
}

/** Числа собранных предметов этого вида по порядку: точки ягодок или цифры. */
export const numbersOf = (items: readonly Item[], kind: 'berry' | 'digit'): number[] =>
  kind === 'berry' ? dotsOf(items) : digitsOf(items);

export function syllablesOf(items: readonly Item[]): string[] {
  return items.flatMap((i) => (i.kind === 'syllable' ? [i.syllable] : []));
}

/** Буквы, которые задание собирает по порядку: слово или слог; null — задание не про порядок букв. */
export function letterSequence(task: Task): string | null {
  return task.type === 'buildWord' ? task.word : task.type === 'syllable' ? task.syllable : null;
}

const startsWith = <T>(whole: readonly T[], part: readonly T[]) =>
  part.length <= whole.length && part.every((x, i) => x === whole[i]);

export function checkTask(task: Task, items: readonly Item[]): Verdict {
  switch (task.type) {
    case 'reach':
      return OK;
    case 'deliverLetter': {
      const got = lettersOf(items, 'letter');
      if (got.length === 0) return fail({ kind: 'missingLetter', want: task.letter });
      const wrong = got.find((l) => l !== task.letter);
      return wrong !== undefined ? fail({ kind: 'wrongLetter', got: wrong, want: task.letter }) : OK;
    }
    case 'firstSound': {
      const got = lettersOf(items, 'picture');
      if (got.length === 0) return fail({ kind: 'missingPicture', want: task.letter });
      const wrong = got.find((l) => l !== task.letter);
      return wrong !== undefined ? fail({ kind: 'wrongPicture', got: wrong, want: task.letter }) : OK;
    }
    case 'buildWord':
    case 'syllable': {
      const want = letterSequence(task) ?? '';
      const got = lettersOf(items, 'letter').join('');
      return got === want ? OK : fail({ kind: 'wrongWord', got, want });
    }
    case 'readWord': {
      const got = syllablesOf(items);
      const same = got.length === task.syllables.length && startsWith(task.syllables, got);
      return same ? OK : fail({ kind: 'wrongSyllables', got, want: task.syllables });
    }
    case 'countApples': {
      const got = items.filter((i) => i.kind === 'apple').length;
      return got === task.count ? OK : fail({ kind: 'wrongCount', got, want: task.count });
    }
    case 'pattern': {
      const got = colorsOf(items);
      const same = got.length === task.colors.length && got.every((c, i) => c === task.colors[i]);
      return same ? OK : fail({ kind: 'wrongPattern', want: task.colors });
    }
    case 'collectInOrder':
    case 'digitOrder': {
      const { kind, want } = orderWanted(task)!;
      const got = numbersOf(items, kind);
      if (got.length === want.length && startsWith(want, got)) return OK;
      return fail(
        task.type === 'collectInOrder'
          ? { kind: 'wrongOrder', got, want: task.count }
          : { kind: 'wrongDigits', got, want, gap: task.gap !== undefined },
      );
    }
    case 'compare': {
      const got = basketsOf(items);
      return got.length === 1 && got[0] === task.apples ? OK : fail({ kind: 'wrongBasket', got, want: task.apples, mode: task.mode });
    }
  }
}

/** Задание уровня целиком: сначала ворота (§4.2), потом арка (§4.8), потом само задание. */
export function checkLevel(level: Pick<Level, 'task' | 'locked' | 'items'>, items: readonly Item[]): Verdict {
  if (level.locked && !hasKey(items)) return fail({ kind: 'locked' });
  if (hasArch(level.items) && !hasArch(items)) return fail({ kind: 'arch' });
  return checkTask(level.task, items);
}

/** Может ли дорожка, собравшая items, ещё выполнить задание (если дальше собрать нужное). */
export function prefixViable(task: Task, items: readonly Item[]): boolean {
  switch (task.type) {
    case 'reach':
      return true;
    case 'deliverLetter':
      return lettersOf(items, 'letter').every((l) => l === task.letter);
    case 'firstSound':
      return lettersOf(items, 'picture').every((l) => l === task.letter);
    case 'buildWord':
    case 'syllable':
      return (letterSequence(task) ?? '').startsWith(lettersOf(items, 'letter').join(''));
    case 'readWord':
      return startsWith(task.syllables, syllablesOf(items));
    case 'countApples':
      return items.filter((i) => i.kind === 'apple').length <= task.count;
    case 'pattern': {
      const got = colorsOf(items);
      return got.length <= task.colors.length && got.every((c, i) => c === task.colors[i]);
    }
    case 'collectInOrder':
    case 'digitOrder': {
      const { kind, want } = orderWanted(task)!;
      return startsWith(want, numbersOf(items, kind));
    }
    case 'compare': {
      const got = basketsOf(items);
      return got.length <= 1 && got.every((n) => n === task.apples);
    }
  }
}
