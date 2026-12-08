import { describe, it, expect } from 'vitest';
import { basketCards, cardsLeft, countCards, deckOrder, followTaken, hasCard, maxSteps, minCards, planCards, writable } from './deck';
import type { Block } from './program';
import type { DeckCard, Dir } from './types';

const arrows = (...dirs: Dir[]): Block[] => dirs.map((dir) => ({ kind: 'dir', dir }));
const loop = (times: number, ...pattern: Dir[]): Block => ({ kind: 'repeat', pattern, times });

describe('cardsLeft', () => {
  const deck: DeckCard[] = ['right', 'right', 'up', 'repeat'];
  it('is the deck minus the arrows of the strip', () => {
    expect(cardsLeft(deck, arrows('right'))).toEqual({ left: 0, up: 1, down: 0, right: 1, repeat: 1 });
  });
  it('a frame costs one 🔁 card plus one card per pattern arrow, ×N costs nothing', () => {
    expect(cardsLeft(deck, [loop(3, 'right', 'up')])).toEqual({ left: 0, up: 0, down: 0, right: 1, repeat: 0 });
  });
  it('an open frame (times 1) already spends its cards', () => {
    expect(cardsLeft(deck, [loop(1, 'up')])).toEqual({ left: 0, up: 0, down: 0, right: 2, repeat: 0 });
  });
  it('hasCard', () => {
    expect(hasCard(deck, arrows('up'), 'up')).toBe(false);
    expect(hasCard(deck, arrows('up'), 'right')).toBe(true);
    expect(hasCard(deck, [], 'left')).toBe(false);
  });
});

describe('basket order', () => {
  it('groups cards by direction in the keypad order: ← ↑ ↓ → 🔁', () => {
    expect(deckOrder(['right', 'repeat', 'up', 'right', 'left', 'down'])).toEqual(['left', 'up', 'down', 'right', 'right', 'repeat']);
  });
  it('marks the first cards of a group as used, so the basket does not jump', () => {
    expect(basketCards(['right', 'up', 'right'], arrows('right'))).toEqual([
      { card: 'up', used: false },
      { card: 'right', used: true },
      { card: 'right', used: false },
    ]);
  });
});

describe('writable', () => {
  it('without 🔁: counts arrows', () => {
    const left = countCards(['right', 'right', 'up']);
    expect(writable(['right', 'up', 'right'], left)).toBe(true);
    expect(writable(['right', 'right', 'right'], left)).toBe(false);
    expect(writable([], left)).toBe(true);
  });
  it('with 🔁: a staircase from → ↑ 🔁', () => {
    const left = countCards(['right', 'up', 'repeat']);
    expect(writable(['right', 'up', 'right', 'up', 'right', 'up'], left)).toBe(true);
    expect(writable(['right', 'right', 'right', 'up'], left)).toBe(true);
    expect(writable(['right', 'up', 'up', 'right'], left)).toBe(false);
    expect(writable(['up', 'right', 'up', 'right', 'right'], left)).toBe(false);
  });
  it('×N only up to ×4, pattern only up to 3 arrows', () => {
    const left = countCards(['right', 'repeat']);
    expect(writable(Array<Dir>(4).fill('right'), left)).toBe(true);
    expect(writable(Array<Dir>(5).fill('right'), left)).toBe(false);
  });
  it('does not change the counts it is given', () => {
    const left = countCards(['right', 'up', 'repeat']);
    writable(['right', 'up', 'right', 'up'], left);
    expect(left).toEqual(countCards(['right', 'up', 'repeat']));
  });
});

describe('minCards and maxSteps', () => {
  it('the fewest cards that write the path, or null', () => {
    expect(minCards(['right', 'up', 'right', 'up'], countCards(['right', 'up', 'right', 'up', 'repeat']))).toBe(3);
    expect(minCards(['right', 'up'], countCards(['right', 'up', 'up']))).toBe(2);
    expect(minCards(['left'], countCards(['right']))).toBeNull();
  });
  it('the longest path the cards can write', () => {
    expect(maxSteps(countCards(['right', 'up']))).toBe(2);
    expect(maxSteps(countCards(['right', 'up', 'repeat']))).toBe(8);
    expect(maxSteps(countCards(['right', 'up', 'up', 'down', 'repeat']))).toBe(4 + 9);
  });
});

describe('followTaken: the pressed card is the one that leaves the basket', () => {
  const deck: DeckCard[] = ['right', 'right', 'right', 'up'];
  // Порядок корзинки: ↑ → → →  (индексы 0 1 2 3).
  it('keeps the pressed place, not the first of its kind', () => {
    const t = followTaken([], deck, arrows('right'), 3);
    expect(t).toEqual([3]);
    expect(basketCards(deck, arrows('right'), t).map((c) => c.used)).toEqual([false, false, false, true]);
    expect(followTaken(t, deck, arrows('right', 'right'), 1)).toEqual([3, 1]);
  });
  it('undo and clear free exactly the places of the removed cards', () => {
    const t = followTaken(followTaken([3], deck, arrows('right', 'up'), 0), deck, arrows('right', 'up', 'right'), 2);
    expect(t).toEqual([3, 0, 2]);
    expect(followTaken(t, deck, arrows('right', 'up'))).toEqual([3, 0]);
    expect(followTaken(t, deck, [])).toEqual([]);
  });
  it('a frame: 🔁 first, then its pattern', () => {
    const d: DeckCard[] = ['right', 'up', 'repeat'];
    // Порядок: ↑ → 🔁.
    expect(followTaken(followTaken([2], d, [loop(1, 'up')], 0), d, [loop(1, 'up')])).toEqual([2, 0]);
  });
  it('falls back to the first free place when the memory does not match', () => {
    expect(followTaken([0], deck, arrows('right'))).toEqual([1]);
  });
});

describe('planCards', () => {
  it('plain cards first, a frame only when needed', () => {
    expect(planCards(['right', 'up'], countCards(['right', 'up', 'repeat']))).toEqual(arrows('right', 'up'));
    expect(planCards(['right', 'up', 'right', 'up'], countCards(['right', 'up', 'repeat']))).toEqual([loop(2, 'right', 'up')]);
    expect(planCards(['left'], countCards(['right']))).toBeNull();
  });
});
