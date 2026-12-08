import { describe, it, expect } from 'vitest';
import { overflow } from './badge';
import type { Item } from '../core/types';

const at = { x: 0, y: 0 };
const apple: Item = { kind: 'apple', at };
const letter = (l: string): Item => ({ kind: 'letter', at, letter: l });
const picture = (l: string): Item => ({ kind: 'picture', at, letter: l });
const flower = (color: 'red' | 'blue'): Item => ({ kind: 'flower', at, color });

describe('task badge overflow', () => {
  it('shows apples beyond the count as wrong extras', () => {
    expect(overflow({ type: 'countApples', count: 2 }, [apple, apple])).toEqual([]);
    expect(overflow({ type: 'countApples', count: 2 }, [apple, apple, apple])).toEqual([{ item: apple, wrong: true }]);
  });

  it('shows flowers beyond the pattern as wrong extras', () => {
    const task = { type: 'pattern', colors: ['red', 'blue', 'red'] } as const;
    expect(overflow({ ...task, colors: [...task.colors] }, [flower('red'), flower('blue'), flower('red'), flower('blue')])).toEqual([
      { item: flower('blue'), wrong: true },
    ]);
  });

  it('shows letters beyond the word as wrong extras', () => {
    expect(overflow({ type: 'buildWord', word: 'КОТ' }, ['К', 'О', 'Т', 'И'].map(letter))).toEqual([
      { item: letter('И'), wrong: true },
    ]);
  });

  it('shows letters and pictures after the first, wrong unless they match', () => {
    expect(overflow({ type: 'deliverLetter', letter: 'А' }, [letter('А'), letter('О'), letter('А')])).toEqual([
      { item: letter('О'), wrong: true },
      { item: letter('А'), wrong: false },
    ]);
    expect(overflow({ type: 'firstSound', letter: 'С' }, [picture('С'), picture('Ш')])).toEqual([
      { item: picture('Ш'), wrong: true },
    ]);
  });

  it('shows letters beyond a syllable and plates beyond a word as wrong extras', () => {
    expect(overflow({ type: 'syllable', syllable: 'МА' }, ['М', 'А', 'О'].map(letter))).toEqual([
      { item: letter('О'), wrong: true },
    ]);
    const plate = (s: string): Item => ({ kind: 'syllable', at, syllable: s });
    expect(overflow({ type: 'readWord', syllables: ['МА', 'МА'] }, [plate('МА'), plate('МА')])).toEqual([]);
    expect(overflow({ type: 'readWord', syllables: ['ЛИ', 'СА'] }, ['ЛИ', 'СА', 'ЛУ'].map(plate))).toEqual([
      { item: plate('ЛУ'), wrong: true },
    ]);
  });

  it('ignores items the task does not care about', () => {
    expect(overflow({ type: 'reach' }, [apple, letter('А')])).toEqual([]);
    expect(overflow({ type: 'countApples', count: 1 }, [letter('А'), apple, { kind: 'key', at }])).toEqual([]);
  });
});

describe('task badge overflow: berries (§4.8)', () => {
  it('shows berries beyond the count as wrong extras, ignores the arch', () => {
    const berry = (dots: number): Item => ({ kind: 'berry', at, dots });
    const got = [berry(1), { kind: 'arch', at } as Item, berry(2), berry(3)];
    expect(overflow({ type: 'collectInOrder', count: 2 }, got)).toEqual([{ item: berry(3), wrong: true }]);
  });
});

describe('overflow: district 10 (§4.9)', () => {
  const at = { x: 0, y: 0 };
  it('digits beyond the row, baskets beyond one', () => {
    const digit = (n: number): Item => ({ kind: 'digit', at, n });
    const basket = (apples: number): Item => ({ kind: 'basket', at, apples });
    expect(overflow({ type: 'digitOrder', row: [1, 2, 3] }, [digit(1), digit(2), digit(3), digit(4)])).toEqual([{ item: digit(4), wrong: true }]);
    expect(overflow({ type: 'digitOrder', row: [1, 2, 3], gap: 2 }, [digit(2), digit(4)])).toEqual([{ item: digit(4), wrong: true }]);
    expect(overflow({ type: 'compare', mode: 'less', apples: 2 }, [basket(2), basket(4)])).toEqual([{ item: basket(4), wrong: true }]);
    expect(overflow({ type: 'compare', mode: 'less', apples: 2 }, [basket(2)])).toEqual([]);
  });
});
