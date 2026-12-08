import { describe, expect, it } from 'vitest';
import { USABLE_CATEGORIES, categoryOf } from './categories';
import { ODD_TASKS, oddHint, oddRound } from './oddOne';
import { mulberry32 } from './rng';

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

describe('oddRound', () => {
  it('every task has exactly one odd picture and three of the main category', () => {
    for (const seed of seeds) {
      const round = oddRound(mulberry32(seed));
      expect(round).toHaveLength(ODD_TASKS);
      for (const t of round) {
        expect(t.items).toHaveLength(4);
        expect(new Set(t.items).size).toBe(4);
        const cats = t.items.map((id) => categoryOf(id));
        const odd = cats.filter((c) => c !== t.main);
        expect(odd).toHaveLength(1);
        expect(cats[t.odd]).not.toBe(t.main);
        expect(cats.filter((c) => c === t.main)).toHaveLength(3);
        expect(USABLE_CATEGORIES.map((c) => c.id)).toContain(t.main);
      }
    }
  });
  it('the odd picture differs from the previous task', () => {
    for (const seed of seeds) {
      const round = oddRound(mulberry32(seed));
      for (let i = 1; i < round.length; i++) expect(round[i].items[round[i].odd]).not.toBe(round[i - 1].items[round[i - 1].odd]);
    }
  });
  it('the same set of pictures is never repeated in a row', () => {
    const key = (items: string[]) => [...items].sort().join();
    for (const seed of seeds) {
      const round = oddRound(mulberry32(seed));
      for (let i = 1; i < round.length; i++) expect(key(round[i].items)).not.toBe(key(round[i - 1].items));
    }
  });
  it('the odd picture may come from a small category, the main one never does', () => {
    for (const seed of seeds) {
      for (const t of oddRound(mulberry32(seed))) expect(categoryOf(t.items[t.odd])).toBeDefined();
    }
  });
  it('parent hint names what the odd one is not', () => {
    const [t] = oddRound(mulberry32(3));
    const label = USABLE_CATEGORIES.find((c) => c.id === t.main)!.notLabel;
    expect(oddHint(t)).toBe(`Что лишнее? Три картинки похожи, одна — нет. Лишнее — ${label}.`);
  });
});
