import { describe, expect, it } from 'vitest';
import { letterInfo } from '../content/alphabet';
import { mulberry32 } from './rng';
import {
  MEMORY_LETTERS,
  MEMORY_ROUNDS,
  adjacentPairs,
  flip,
  hideMiss,
  memoryDeck,
  memoryDone,
  memoryHint,
  memoryRoundOf,
  newMemory,
  type MemoryCard,
} from './memory';

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

function pairsOf(cards: MemoryCard[]) {
  const m = new Map<string, number[]>();
  cards.forEach((c, i) => m.set(c.pair, [...(m.get(c.pair) ?? []), i]));
  return m;
}

describe('memory rounds', () => {
  it('grow from 2×3 pictures to 3×4 pictures to 3×4 letters, then repeat the last', () => {
    expect(MEMORY_ROUNDS.map((r) => [r.cols, r.rows, r.mode])).toEqual([
      [3, 2, 'same'],
      [4, 3, 'same'],
      [4, 3, 'letter'],
    ]);
    expect(memoryRoundOf(0)).toBe(MEMORY_ROUNDS[0]);
    expect(memoryRoundOf(7)).toBe(MEMORY_ROUNDS[2]);
  });
  it('parent hint depends on the mode', () => {
    expect(memoryHint(MEMORY_ROUNDS[0])).toBe('Найди пары одинаковых картинок.');
    expect(memoryHint(MEMORY_ROUNDS[2])).toBe('Найди пары: буква и картинка, которая на неё начинается.');
  });
});

describe('memoryDeck', () => {
  it('every pair appears exactly twice and fills the grid', () => {
    for (const round of MEMORY_ROUNDS) {
      const deck = memoryDeck(round, mulberry32(5));
      expect(deck).toHaveLength(round.cols * round.rows);
      for (const idx of pairsOf(deck).values()) expect(idx).toHaveLength(2);
    }
  });
  it('same mode: both cards show the same picture', () => {
    const deck = memoryDeck(MEMORY_ROUNDS[1], mulberry32(9));
    for (const [a, b] of pairsOf(deck).values()) expect(deck[a].face).toEqual(deck[b].face);
  });
  it('letter mode: a letter and the picture of that letter', () => {
    for (const seed of seeds.slice(0, 50)) {
      const deck = memoryDeck(MEMORY_ROUNDS[2], mulberry32(seed));
      for (const [a, b] of pairsOf(deck).values()) {
        const faces = [deck[a].face, deck[b].face];
        const letter = faces.find((f) => f.kind === 'letter');
        const pic = faces.find((f) => f.kind === 'picture');
        expect(letter && pic).toBeTruthy();
        if (letter?.kind === 'letter' && pic?.kind === 'picture') expect(letterInfo(letter.letter).picture).toBe(pic.id);
      }
    }
  });
  it('pairs are not all side by side: at most half are neighbours', () => {
    for (const round of MEMORY_ROUNDS) {
      for (const seed of seeds) {
        const deck = memoryDeck(round, mulberry32(seed));
        expect(adjacentPairs(deck, round.cols)).toBeLessThanOrEqual(Math.floor(deck.length / 4));
      }
    }
  });
  it('constant rng still gives a valid spread deck', () => {
    for (const round of MEMORY_ROUNDS) {
      for (const c of [0, 0.5, 0.999]) {
        const deck = memoryDeck(round, () => c);
        expect(deck).toHaveLength(round.cols * round.rows);
        for (const idx of pairsOf(deck).values()) expect(idx).toHaveLength(2);
        expect(adjacentPairs(deck, round.cols)).toBeLessThanOrEqual(Math.floor(deck.length / 4));
      }
    }
  });
  it('letter mode uses only letters whose word starts with that letter (no Ы — сыр)', () => {
    expect(MEMORY_LETTERS.map((l) => l.letter)).not.toContain('Ы');
    for (const l of MEMORY_LETTERS) expect(l.word.toUpperCase().startsWith(l.letter)).toBe(true);
    expect(MEMORY_LETTERS.length).toBeGreaterThanOrEqual(6);
    for (const seed of seeds) {
      for (const c of memoryDeck(MEMORY_ROUNDS[2], mulberry32(seed))) {
        if (c.face.kind === 'letter') expect(c.face.letter).not.toBe('Ы');
      }
    }
  });
  it('adjacentPairs counts horizontal and vertical neighbours only', () => {
    const c = (pair: string): MemoryCard => ({ pair, face: { kind: 'picture', id: 'cat' } });
    // a a b / c b c  — «a» рядом, «b» по диагонали, «c» далеко.
    expect(adjacentPairs([c('a'), c('a'), c('b'), c('c'), c('b'), c('c')], 3)).toBe(1);
    // a b / a b — обе пары вертикально.
    expect(adjacentPairs([c('a'), c('b'), c('a'), c('b')], 2)).toBe(2);
  });
});

describe('flip', () => {
  const card = (pair: string): MemoryCard => ({ pair, face: { kind: 'picture', id: 'cat' } });
  const start = () => newMemory([card('a'), card('b'), card('a'), card('b')]);

  it('two equal cards match and stay open', () => {
    let s = start();
    let r = flip(s, 0);
    expect(r.result).toBe('opened');
    r = flip(r.state, 2);
    expect(r.result).toBe('match');
    s = r.state;
    expect(s.matched).toEqual([true, false, true, false]);
    expect(s.open).toEqual([]);
  });
  it('two different cards miss and block further flips until hidden', () => {
    let r = flip(start(), 0);
    r = flip(r.state, 1);
    expect(r.result).toBe('miss');
    expect(r.state.open).toEqual([0, 1]);
    expect(flip(r.state, 2).result).toBe('ignored');
    const hidden = hideMiss(r.state);
    expect(hidden.open).toEqual([]);
    expect(flip(hidden, 2).result).toBe('opened');
  });
  it('ignores an open or matched card', () => {
    let r = flip(start(), 0);
    expect(flip(r.state, 0).result).toBe('ignored');
    r = flip(r.state, 2);
    expect(flip(r.state, 0).result).toBe('ignored');
  });
  it('done when all matched', () => {
    let s = start();
    for (const i of [0, 2, 1, 3]) s = flip(s, i).state;
    expect(memoryDone(s)).toBe(true);
    expect(memoryDone(start())).toBe(false);
  });
});
