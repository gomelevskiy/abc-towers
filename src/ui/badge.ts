import type { Item, Task } from '../core/types';
import { letterSequence, orderWanted } from '../core/tasks';

/** Лишний подобранный предмет: для него на значке задания появляется дополнительная клеточка. */
export interface Extra {
  item: Item;
  /** Красная клеточка: предмет мешает заданию. */
  wrong: boolean;
}

const all = (items: readonly Item[]) => items.map((item) => ({ item, wrong: true }));

/**
 * Предметы, которым на значке не хватило клеточек: яблочки сверх счёта, цветочки сверх узора,
 * буквы сверх слова или слога, плашки сверх слова, ягодки и цифры сверх ряда, вторая корзинка, вторая и следующие буквы или картинки (§4).
 */
export function overflow(task: Task, got: readonly Item[]): Extra[] {
  switch (task.type) {
    case 'reach':
      return [];
    case 'deliverLetter':
    case 'firstSound': {
      const kind = task.type === 'deliverLetter' ? 'letter' : 'picture';
      return got
        .filter((i) => i.kind === kind)
        .slice(1)
        .map((item) => ({ item, wrong: item.kind === kind && item.letter !== task.letter }));
    }
    case 'buildWord':
    case 'syllable':
      return all(got.filter((i) => i.kind === 'letter').slice((letterSequence(task) ?? '').length));
    case 'readWord':
      return all(got.filter((i) => i.kind === 'syllable').slice(task.syllables.length));
    case 'countApples':
      return all(got.filter((i) => i.kind === 'apple').slice(task.count));
    case 'pattern':
      return all(got.filter((i) => i.kind === 'flower').slice(task.colors.length));
    case 'collectInOrder':
    case 'digitOrder': {
      const { kind, want } = orderWanted(task)!;
      return all(got.filter((i) => i.kind === kind).slice(want.length));
    }
    case 'compare':
      return all(got.filter((i) => i.kind === 'basket').slice(1));
  }
}
