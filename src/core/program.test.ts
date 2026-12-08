import { describe, it, expect } from 'vitest';
import { blockSteps, compress, expand, locate, presses, usesGift, usesRepeat, type Block } from './program';

const dir = (d: 'up' | 'down' | 'left' | 'right'): Block => ({ kind: 'dir', dir: d });
const stairs: Block[] = [dir('up'), { kind: 'repeat', pattern: ['right', 'up'], times: 3 }, dir('right')];

describe('program', () => {
  it('expands repeat blocks into steps', () => {
    expect(expand(stairs)).toEqual(['up', 'right', 'up', 'right', 'up', 'right', 'up', 'right']);
    expect(expand([])).toEqual([]);
  });

  it('knows whether a real repeat was used', () => {
    expect(usesRepeat(stairs)).toBe(true);
    expect(usesRepeat([dir('up'), { kind: 'repeat', pattern: ['right'], times: 1 }])).toBe(false);
    expect(usesRepeat([dir('up')])).toBe(false);
  });

  it('locates the block and the arrow inside a pattern for each step', () => {
    expect(locate(stairs, 0)).toEqual({ block: 0, inner: 0 });
    expect(locate(stairs, 1)).toEqual({ block: 1, inner: 0 });
    expect(locate(stairs, 4)).toEqual({ block: 1, inner: 1 });
    expect(locate(stairs, 7)).toEqual({ block: 2, inner: 0 });
    expect(locate(stairs, 8)).toBeNull();
  });

  it('locates nothing inside an open empty frame', () => {
    const open: Block[] = [dir('right'), { kind: 'repeat', pattern: [], times: 1 }];
    expect(locate(open, 0)).toEqual({ block: 0, inner: 0 });
    expect(locate(open, 1)).toBeNull();
  });

  it('counts presses: arrows plus 🔁 and ×N for each frame', () => {
    expect(presses(stairs)).toBe(1 + 4 + 1);
    expect(presses([dir('up'), dir('up')])).toBe(2);
  });

  it('compresses a staircase into one repeat frame', () => {
    const blocks = compress(['right', 'up', 'right', 'up', 'right', 'up', 'right', 'up', 'right'])!;
    expect(blocks).toEqual([{ kind: 'repeat', pattern: ['right', 'up'], times: 4 }, dir('right')]);
    expect(presses(blocks)).toBe(5);
  });

  it('finds no useful repeat in a short or irregular path', () => {
    expect(compress(['right', 'up', 'left'])).toBeNull();
    expect(compress(['right', 'right'])).toBeNull();
  });
});

describe('program: arrows with a step count (§4.10)', () => {
  const cards: Block[] = [
    { kind: 'dir', dir: 'right', n: 3 },
    { kind: 'dir', dir: 'up', n: 2 },
    { kind: 'dir', dir: 'right' },
  ];

  it('expands an arrow with n into n steps; without n it is one step', () => {
    expect(expand(cards)).toEqual(['right', 'right', 'right', 'up', 'up', 'right']);
    expect(blockSteps(cards[0])).toBe(3);
    expect(blockSteps(cards[2])).toBe(1);
  });

  it('locates every step of a card in that card', () => {
    expect([0, 1, 2, 3, 4, 5].map((s) => locate(cards, s)?.block)).toEqual([0, 0, 0, 1, 1, 2]);
    expect(locate(cards, 6)).toBeNull();
  });

  it('counts a card with a number as two presses (arrow and number)', () => {
    expect(presses(cards)).toBe(5);
  });
});

describe('program: the gift box (§4.11)', () => {
  const gift: Block = { kind: 'gift' };
  const box = ['right', 'up'] as const;
  const main: Block[] = [dir('up'), gift, gift, dir('right')];

  it('a 🎁 card runs the arrows of the box', () => {
    expect(expand(main, box)).toEqual(['up', 'right', 'up', 'right', 'up', 'right']);
    expect(blockSteps(gift, box)).toBe(2);
    // Пустая коробка: 🎁 не делает шагов; без коробки — тоже.
    expect(expand([gift, dir('up')])).toEqual(['up']);
    expect(blockSteps(gift)).toBe(0);
  });

  it('locates the 🎁 card and the arrow inside the box', () => {
    expect(locate(main, 0, box)).toEqual({ block: 0, inner: 0 });
    expect(locate(main, 1, box)).toEqual({ block: 1, inner: 0 });
    expect(locate(main, 2, box)).toEqual({ block: 1, inner: 1 });
    expect(locate(main, 3, box)).toEqual({ block: 2, inner: 0 });
    expect(locate(main, 5, box)).toEqual({ block: 3, inner: 0 });
    expect(locate(main, 6, box)).toBeNull();
  });

  it('a 🎁 is one press; usesGift tells whether the box is used', () => {
    expect(presses([gift, dir('up')])).toBe(2);
    expect(usesGift(main)).toBe(true);
    expect(usesGift([dir('up')])).toBe(false);
  });
});
