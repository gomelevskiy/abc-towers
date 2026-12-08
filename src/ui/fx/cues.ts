import type { Item, Task } from '../../core/types';
import { colorsOf, dotsWanted, orderWanted, type Reason } from '../../core/tasks';
import { overflow } from '../badge';

/** Клеточка значка задания, к которой обращена анимация: слот задания, лишняя клеточка, замочек или арка (§4.8). */
export type Target = { kind: 'slot'; index: number } | { kind: 'extra'; index: number } | { kind: 'lock' } | { kind: 'arch' };

/** Имя клеточки для data-target на значке. */
export const targetKey = (t: Target): string => (t.kind === 'lock' || t.kind === 'arch' ? t.kind : `${t.kind}-${t.index}`);

/** Какие предметы задание раскладывает по слотам значка и сколько слотов. */
function slotsOf(task: Task): { kind: Item['kind']; count: number } | null {
  switch (task.type) {
    case 'reach':
      return null;
    case 'deliverLetter':
      return { kind: 'letter', count: 1 };
    case 'firstSound':
      return { kind: 'picture', count: 1 };
    case 'buildWord':
      return { kind: 'letter', count: task.word.length };
    case 'syllable':
      return { kind: 'letter', count: task.syllable.length };
    case 'readWord':
      return { kind: 'syllable', count: task.syllables.length };
    case 'countApples':
      return { kind: 'apple', count: task.count };
    case 'pattern':
      return { kind: 'flower', count: task.colors.length };
    case 'collectInOrder':
    case 'digitOrder': {
      const { kind, want } = orderWanted(task)!;
      return { kind, count: want.length };
    }
    case 'compare':
      return { kind: 'basket', count: 1 };
  }
}

/**
 * Куда на значке летит только что подобранный предмет (before — подобранное до него).
 * null — значку предмет не нужен: он просто исчезает с искрами.
 */
export function badgeTarget(task: Task, before: readonly Item[], item: Item): Target | null {
  if (item.kind === 'key') return { kind: 'lock' };
  if (item.kind === 'arch') return { kind: 'arch' };
  const slots = slotsOf(task);
  if (!slots || item.kind !== slots.kind) return null;
  const n = before.filter((i) => i.kind === slots.kind).length;
  return n < slots.count ? { kind: 'slot', index: n } : { kind: 'extra', index: n - slots.count };
}

/** Первая позиция, где собранное расходится с нужным (или длина более короткого списка). */
function firstMismatch<T>(got: readonly T[], want: readonly T[]): number {
  let i = 0;
  while (i < got.length && i < want.length && got[i] === want[i]) i++;
  return i;
}

/**
 * Клеточка, которая мигает, когда пони дошла до замка, а задание не выполнено (§3.3):
 * пустой слот — «тут не хватает», красная клеточка — «это лишнее», замочек — «нужен ключик».
 */
export function blame(task: Task, got: readonly Item[], reason: Reason): Target {
  const firstExtra = (): Target => ({ kind: 'extra', index: Math.max(0, overflow(task, got).findIndex((e) => e.wrong)) });
  const slotOr = (i: number, slots: number): Target => (i < slots ? { kind: 'slot', index: i } : firstExtra());
  switch (reason.kind) {
    case 'locked':
      return { kind: 'lock' };
    case 'arch':
      return { kind: 'arch' };
    case 'missingLetter':
    case 'missingPicture':
      return { kind: 'slot', index: 0 };
    case 'wrongLetter':
    case 'wrongPicture': {
      const kind = reason.kind === 'wrongLetter' ? 'letter' : 'picture';
      const first = got.find((i) => i.kind === kind);
      const firstWrong = first !== undefined && first.kind === kind && first.letter !== reason.want;
      return firstWrong ? { kind: 'slot', index: 0 } : firstExtra();
    }
    case 'wrongWord':
      return slotOr(firstMismatch([...reason.got], [...reason.want]), reason.want.length);
    case 'wrongCount':
      return slotOr(Math.min(reason.got, reason.want), reason.want);
    case 'wrongPattern':
      return slotOr(firstMismatch(colorsOf(got), reason.want), reason.want.length);
    case 'wrongSyllables':
      return slotOr(firstMismatch(reason.got, reason.want), reason.want.length);
    case 'wrongOrder':
      return slotOr(firstMismatch(reason.got, dotsWanted(reason.want)), reason.want);
    case 'wrongDigits':
      return slotOr(firstMismatch(reason.got, reason.want), reason.want.length);
    case 'wrongBasket':
      // Ни одной или не та — мигает клеточка корзинки; первая верная, а вторая лишняя — красная лишняя.
      return reason.got.length > 0 && reason.got[0] === reason.want ? firstExtra() : { kind: 'slot', index: 0 };
  }
}

/**
 * «Принеси слог» (§4.5): гласная, подобранная сразу после нужной согласной, складывает слог —
 * буквы съезжаются в плашку. Возвращает слог плашки или null, если слияния нет.
 */
export function mergesInto(task: Task, before: readonly Item[], item: Item): string | null {
  if (task.type !== 'syllable' || item.kind !== 'letter') return null;
  const letters = [...before, item].flatMap((i) => (i.kind === 'letter' ? [i.letter] : [])).join('');
  return letters === task.syllable ? task.syllable : null;
}
