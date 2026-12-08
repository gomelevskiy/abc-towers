import { describe, it, expect } from 'vitest';
import { LEVELS } from '../content/levels';
import { makeLevel } from '../core/fixtures';
import { ITEMS, SLOTS, itemOf, newItems, sanitizeOutfit, unlockedItems, wear, wornOutfit, type ItemId } from './outfit';

const levels = [
  makeLevel({ id: 'a1', district: 1 }),
  makeLevel({ id: 'a2', district: 1 }),
  makeLevel({ id: 'b1', district: 2 }),
  makeLevel({ id: 'b2', district: 2 }),
];

describe('outfit: каталог вещей', () => {
  it('13 вещей — по одной на каждый район 1..13, без повторов', () => {
    expect(ITEMS).toHaveLength(13);
    expect(ITEMS.map((i) => i.district)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(13);
  });

  it('у каждого района игры есть вещь', () => {
    for (const d of new Set(LEVELS.map((l) => l.district))) expect(itemOf(d), `район ${d}`).toBeDefined();
  });

  it('4 категории, в каждой 3–4 вещи', () => {
    expect(SLOTS).toEqual(['hat', 'jacket', 'boots', 'glasses']);
    for (const slot of SLOTS) {
      const n = ITEMS.filter((i) => i.slot === slot).length;
      expect(n, slot).toBeGreaterThanOrEqual(3);
      expect(n, slot).toBeLessThanOrEqual(4);
    }
  });

  it('две вещи одной категории не идут подряд', () => {
    for (let i = 1; i < ITEMS.length; i++) expect(ITEMS[i].slot).not.toBe(ITEMS[i - 1].slot);
  });
});

describe('outfit: открытые вещи', () => {
  it('ничего не пройдено — ничего не открыто', () => {
    expect(unlockedItems(levels, {})).toEqual([]);
  });

  it('район открывает вещь, только когда все его уровни пройдены хотя бы на 1★', () => {
    expect(unlockedItems(levels, { a1: 3 })).toEqual([]);
    expect(unlockedItems(levels, { a1: 3, a2: 1 })).toEqual([itemOf(1)!.id]);
    expect(unlockedItems(levels, { a1: 1, a2: 1, b1: 2, b2: 1 })).toEqual([itemOf(1)!.id, itemOf(2)!.id]);
  });

  it('звёзды 0 и неизвестные уровни не считаются', () => {
    expect(unlockedItems(levels, { a1: 0, a2: 2, zz: 3 })).toEqual([]);
  });

  it('новые вещи — открытые после уровня, которых не было до', () => {
    expect(newItems(levels, { a1: 3 }, { a1: 3, a2: 1 })).toEqual([itemOf(1)!.id]);
    expect(newItems(levels, { a1: 3, a2: 1 }, { a1: 3, a2: 3 })).toEqual([]);
    expect(newItems(levels, { a1: 1, a2: 1 }, { a1: 1, a2: 1, b1: 1 })).toEqual([]);
  });

  it('все уровни игры открывают все 13 вещей', () => {
    const all = Object.fromEntries(LEVELS.map((l) => [l.id, 1]));
    expect(unlockedItems(LEVELS, all)).toHaveLength(13);
  });
});

describe('outfit: надеть и снять', () => {
  const [beanie, rubber] = [itemOf(1)!.id, itemOf(2)!.id];
  const cap = itemOf(5)!.id;

  it('надеть кладёт вещь в её категорию, вторая вещь категории заменяет первую', () => {
    expect(wear({}, beanie)).toEqual({ hat: beanie });
    expect(wear({ hat: beanie }, rubber)).toEqual({ hat: beanie, boots: rubber });
    expect(wear({ hat: beanie, boots: rubber }, cap)).toEqual({ hat: cap, boots: rubber });
  });

  it('повторное нажатие на надетую вещь снимает её', () => {
    expect(wear({ hat: beanie, boots: rubber }, beanie)).toEqual({ boots: rubber });
  });

  it('на героя попадают только открытые вещи', () => {
    expect(wornOutfit({ hat: cap, boots: rubber }, [rubber])).toEqual({ boots: rubber });
    expect(wornOutfit({}, [rubber])).toEqual({});
  });

  it('испорченная одежда в сохранении отбрасывается по категориям', () => {
    expect(sanitizeOutfit(undefined)).toEqual({});
    expect(sanitizeOutfit('hat')).toEqual({});
    expect(sanitizeOutfit({ hat: beanie, boots: beanie, glasses: 'ray-ban', scarf: rubber })).toEqual({ hat: beanie });
    const full = Object.fromEntries(SLOTS.map((s) => [s, ITEMS.find((i) => i.slot === s)!.id])) as Record<string, ItemId>;
    expect(sanitizeOutfit(full)).toEqual(full);
  });
});
