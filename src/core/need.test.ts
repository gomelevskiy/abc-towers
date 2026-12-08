import { describe, it, expect } from 'vitest';
import { need } from './need';
import { makeLevel } from './fixtures';
import type { Item } from './types';

const at = (x: number, y: number) => ({ x, y });

describe('need', () => {
  it('treats a wrong letter as a wall and the right one as useful', () => {
    const level = makeLevel({ task: { type: 'deliverLetter', letter: 'А' } });
    const n = need(level, []);
    const a: Item = { kind: 'letter', at: at(1, 0), letter: 'А' };
    const o: Item = { kind: 'letter', at: at(1, 2), letter: 'О' };
    expect(n.wall(o)).toBe(true);
    expect(n.useful(a)).toBe(true);
    expect(n.wall(a)).toBe(false);
  });

  it('turns the right letter into a wall once it is taken', () => {
    const level = makeLevel({ task: { type: 'deliverLetter', letter: 'А' } });
    const a: Item = { kind: 'letter', at: at(1, 0), letter: 'А' };
    expect(need(level, [a]).wall({ ...a, at: at(2, 0) })).toBe(true);
  });

  it('bounds a word by the chain of its letters', () => {
    // Старт (0,1), замок (3,1). М на (1,0), А на (2,2): 2 + 3 + 2 = 7 шагов минимум.
    const level = makeLevel({ task: { type: 'buildWord', word: 'МА' } });
    const m: Item = { kind: 'letter', at: at(1, 0), letter: 'М' };
    const a: Item = { kind: 'letter', at: at(2, 2), letter: 'А' };
    expect(need(level, []).bound(at(0, 1), [m, a])).toBe(7);
  });

  it('is infinite when a needed letter is not reachable', () => {
    const level = makeLevel({ task: { type: 'buildWord', word: 'МА' } });
    const m: Item = { kind: 'letter', at: at(1, 0), letter: 'М' };
    expect(need(level, []).bound(at(0, 1), [m])).toBe(Infinity);
  });

  it('needs only the castle for reach', () => {
    expect(need(makeLevel(), []).bound(at(0, 1), [])).toBe(3);
  });
});

describe('need with a locked gate', () => {
  const level = makeLevel({ locked: true });
  const keyItem: Item = { kind: 'key', at: at(0, 2) };

  it('makes the key useful and bounds the path through it', () => {
    const n = need(level, []);
    expect(n.useful(keyItem)).toBe(true);
    // (0,1) → ключ (0,2): 1 шаг, ключ → замок (3,1): 4 шага.
    expect(n.bound(at(0, 1), [keyItem])).toBe(5);
  });

  it('is infinite without a reachable key', () => {
    expect(need(level, []).bound(at(0, 1), [])).toBe(Infinity);
  });

  it('forgets the gate once the key is taken', () => {
    expect(need(level, [keyItem]).bound(at(0, 1), [])).toBe(3);
  });
});

describe('need for syllables', () => {
  it('treats a letter outside the syllable as a wall', () => {
    const level = makeLevel({ task: { type: 'syllable', syllable: 'МА' } });
    const a: Item = { kind: 'letter', at: at(1, 0), letter: 'А' };
    const o: Item = { kind: 'letter', at: at(1, 2), letter: 'О' };
    expect(need(level, []).wall(o)).toBe(true);
    expect(need(level, []).useful(a)).toBe(true);
  });

  it('bounds a word of plates by the chain of its plates', () => {
    // Старт (0,1), замок (3,1). ЛУ на (1,0), НА на (2,2): 2 + 3 + 2 = 7 шагов минимум.
    const level = makeLevel({ task: { type: 'readWord', syllables: ['ЛУ', 'НА'] } });
    const lu: Item = { kind: 'syllable', at: at(1, 0), syllable: 'ЛУ' };
    const na: Item = { kind: 'syllable', at: at(2, 2), syllable: 'НА' };
    expect(need(level, []).bound(at(0, 1), [lu, na])).toBe(7);
    expect(need(level, []).bound(at(0, 1), [lu])).toBe(Infinity);
  });

  it('turns a plate into a wall once the word no longer needs it', () => {
    const level = makeLevel({ task: { type: 'readWord', syllables: ['ЛУ', 'НА'] } });
    const lu: Item = { kind: 'syllable', at: at(1, 0), syllable: 'ЛУ' };
    expect(need(level, [lu]).wall({ ...lu, at: at(2, 0) })).toBe(true);
    expect(need(level, [lu]).useful({ kind: 'syllable', at: at(2, 2), syllable: 'НА' })).toBe(true);
  });
});

describe('need: berries in order and the arch (§4.8)', () => {
  const berry = (dots: number, x: number, y: number): Item => ({ kind: 'berry', at: at(x, y), dots });

  it('a berry out of order is a wall, the next ones are useful', () => {
    const level = makeLevel({ task: { type: 'collectInOrder', count: 3 } });
    const n = need(level, [berry(1, 1, 0)]);
    expect(n.wall(berry(1, 2, 0))).toBe(true);
    expect(n.wall(berry(3, 2, 0))).toBe(false);
    expect(n.useful(berry(2, 2, 0))).toBe(true);
  });

  it('bounds the order by the chain 1 → 2 → castle', () => {
    // Старт (0,1), замок (3,1); «1» на (1,0), «2» на (2,2): 2 + 3 + 2 = 7.
    const level = makeLevel({ task: { type: 'collectInOrder', count: 2 } });
    expect(need(level, []).bound(at(0, 1), [berry(1, 1, 0), berry(2, 2, 2)])).toBe(7);
  });

  it('the arch must be on the way until it is passed', () => {
    const arch: Item = { kind: 'arch', at: at(1, 0) };
    const level = makeLevel({ items: [arch] });
    expect(need(level, []).useful(arch)).toBe(true);
    expect(need(level, []).bound(at(0, 1), [arch])).toBe(2 + 3);
    expect(need(level, []).bound(at(0, 1), [])).toBe(Infinity);
    expect(need(level, [arch]).bound(at(0, 1), [])).toBe(3);
  });
});

describe('need: digits and baskets (§4.9)', () => {
  const digit = (n: number, x: number, y: number): Item => ({ kind: 'digit', at: at(x, y), n });
  const basket = (apples: number, x: number, y: number): Item => ({ kind: 'basket', at: at(x, y), apples });

  it('a digit out of the row is a wall; the countdown wants 3 first', () => {
    const level = makeLevel({ task: { type: 'digitOrder', row: [3, 2, 1] } });
    const n = need(level, []);
    expect(n.wall(digit(4, 1, 0))).toBe(true);
    expect(n.useful(digit(3, 1, 0))).toBe(true);
    expect(need(level, [digit(3, 1, 0)]).wall(digit(3, 2, 0))).toBe(true);
    // Старт (0,1), замок (3,1): 3 на (1,0), 2 на (2,2), 1 на (2,1): 2 + 3 + 1 + 1 = 7.
    expect(n.bound(at(0, 1), [digit(3, 1, 0), digit(2, 2, 2), digit(1, 2, 1)])).toBe(7);
  });

  it('with a gap only the missing digit is useful', () => {
    const level = makeLevel({ task: { type: 'digitOrder', row: [1, 2, 3], gap: 2 } });
    const n = need(level, []);
    expect(n.useful(digit(2, 1, 0))).toBe(true);
    expect(n.wall(digit(4, 1, 0))).toBe(true);
    expect(n.wall(digit(1, 1, 0))).toBe(true);
  });

  it('a basket with another count is a wall, and so is any second basket', () => {
    const level = makeLevel({ task: { type: 'compare', mode: 'less', apples: 2 } });
    expect(need(level, []).wall(basket(4, 1, 1))).toBe(true);
    expect(need(level, []).useful(basket(2, 1, 0))).toBe(true);
    expect(need(level, [basket(2, 1, 0)]).wall(basket(2, 2, 0))).toBe(true);
    expect(need(level, []).bound(at(0, 1), [basket(2, 1, 0)])).toBe(2 + 3);
    expect(need(level, []).bound(at(0, 1), [])).toBe(Infinity);
  });
});
