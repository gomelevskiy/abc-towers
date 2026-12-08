import { describe, it, expect } from 'vitest';
import { badgeTarget, blame, mergesInto, targetKey } from './cues';
import type { Item, Task } from '../../core/types';
import type { Reason } from '../../core/tasks';

const at = { x: 0, y: 0 };
const apple: Item = { kind: 'apple', at };
const key: Item = { kind: 'key', at };
const letter = (l: string): Item => ({ kind: 'letter', at, letter: l });
const picture = (l: string): Item => ({ kind: 'picture', at, letter: l });
const flower = (color: 'red' | 'blue'): Item => ({ kind: 'flower', at, color });
const plate = (s: string): Item => ({ kind: 'syllable', at, syllable: s });

describe('badgeTarget: where a picked item flies', () => {
  it('fills word slots in order, then extra cells', () => {
    const task = { type: 'buildWord', word: 'КОТ' } as const;
    expect(badgeTarget(task, [], letter('К'))).toEqual({ kind: 'slot', index: 0 });
    expect(badgeTarget(task, [letter('К')], letter('И'))).toEqual({ kind: 'slot', index: 1 });
    expect(badgeTarget(task, ['К', 'О', 'Т'].map(letter), letter('И'))).toEqual({ kind: 'extra', index: 0 });
  });

  it('puts the first letter or picture into the only slot, the rest into extras', () => {
    expect(badgeTarget({ type: 'deliverLetter', letter: 'А' }, [], letter('О'))).toEqual({ kind: 'slot', index: 0 });
    expect(badgeTarget({ type: 'deliverLetter', letter: 'А' }, [letter('А')], letter('О'))).toEqual({ kind: 'extra', index: 0 });
    expect(badgeTarget({ type: 'firstSound', letter: 'С' }, [picture('С')], picture('Ш'))).toEqual({ kind: 'extra', index: 0 });
  });

  it('counts apples and flowers into baskets and pattern cells', () => {
    expect(badgeTarget({ type: 'countApples', count: 2 }, [apple], apple)).toEqual({ kind: 'slot', index: 1 });
    expect(badgeTarget({ type: 'countApples', count: 2 }, [apple, apple], apple)).toEqual({ kind: 'extra', index: 0 });
    expect(badgeTarget({ type: 'pattern', colors: ['red', 'blue', 'red'] }, [flower('red')], flower('red'))).toEqual({
      kind: 'slot',
      index: 1,
    });
  });

  it('sends an extra flower beyond the pattern into the extra cells', () => {
    const task: Task = { type: 'pattern', colors: ['red', 'blue'] };
    expect(badgeTarget(task, [flower('red'), flower('blue')], flower('red'))).toEqual({ kind: 'extra', index: 0 });
  });

  it('sends the key to the padlock', () => {
    expect(badgeTarget({ type: 'reach' }, [], key)).toEqual({ kind: 'lock' });
  });

  it('ignores items the task does not care about', () => {
    expect(badgeTarget({ type: 'reach' }, [], letter('А'))).toBeNull();
    expect(badgeTarget({ type: 'countApples', count: 1 }, [], letter('А'))).toBeNull();
  });
});

describe('blame: which badge cell blinks at the castle', () => {
  it('blinks the padlock when the gate is closed', () => {
    expect(blame({ type: 'reach' }, [], { kind: 'locked' })).toEqual({ kind: 'lock' });
  });

  it('blinks the empty slot when the letter or picture is missing', () => {
    expect(blame({ type: 'deliverLetter', letter: 'А' }, [], { kind: 'missingLetter', want: 'А' })).toEqual({
      kind: 'slot',
      index: 0,
    });
    expect(blame({ type: 'firstSound', letter: 'С' }, [], { kind: 'missingPicture', want: 'С' })).toEqual({
      kind: 'slot',
      index: 0,
    });
  });

  it('blinks the wrong letter: in the slot or in the extra cells', () => {
    const task = { type: 'deliverLetter', letter: 'А' } as const;
    expect(blame(task, [letter('О')], { kind: 'wrongLetter', got: 'О', want: 'А' })).toEqual({ kind: 'slot', index: 0 });
    expect(blame(task, [letter('А'), letter('А'), letter('О')], { kind: 'wrongLetter', got: 'О', want: 'А' })).toEqual({
      kind: 'extra',
      index: 1,
    });
  });

  it('blinks the first wrong or empty cell of a word', () => {
    const task = { type: 'buildWord', word: 'КОТ' } as const;
    const reason = (got: string) => ({ kind: 'wrongWord', got, want: 'КОТ' }) as const;
    expect(blame(task, ['К', 'И'].map(letter), reason('КИ'))).toEqual({ kind: 'slot', index: 1 });
    expect(blame(task, ['К', 'О'].map(letter), reason('КО'))).toEqual({ kind: 'slot', index: 2 });
    expect(blame(task, ['К', 'О', 'Т', 'И'].map(letter), reason('КОТИ'))).toEqual({ kind: 'extra', index: 0 });
  });

  it('blinks the first empty basket or the first extra apple', () => {
    const task = { type: 'countApples', count: 3 } as const;
    expect(blame(task, [apple], { kind: 'wrongCount', got: 1, want: 3 })).toEqual({ kind: 'slot', index: 1 });
    expect(blame({ ...task, count: 2 }, [apple, apple, apple], { kind: 'wrongCount', got: 3, want: 2 })).toEqual({
      kind: 'extra',
      index: 0,
    });
  });

  it('blames the picture: slot when the first one is wrong, extra otherwise', () => {
    const task = { type: 'firstSound', letter: 'С' } as const;
    const reason = { kind: 'wrongPicture', got: 'Ш', want: 'С' } as const;
    expect(blame(task, [picture('Ш')], reason)).toEqual({ kind: 'slot', index: 0 });
    expect(blame(task, [picture('С'), picture('С'), picture('Ш')], reason)).toEqual({ kind: 'extra', index: 1 });
  });

  it('blinks the first extra flower when more were collected than the pattern needs', () => {
    const colors: ('red' | 'blue')[] = ['red', 'blue'];
    const task = { type: 'pattern', colors } as const;
    const reason = { kind: 'wrongPattern', want: colors } as const;
    expect(blame(task, [flower('red'), flower('blue'), flower('red')], reason)).toEqual({ kind: 'extra', index: 0 });
  });

  it('blinks the first broken cell of a pattern', () => {
    const colors: ('red' | 'blue')[] = ['red', 'blue', 'red'];
    const task = { type: 'pattern', colors } as const;
    const reason = { kind: 'wrongPattern', want: colors } as const;
    expect(blame(task, [flower('red'), flower('red')], reason)).toEqual({ kind: 'slot', index: 1 });
    expect(blame(task, [flower('red'), flower('blue')], reason)).toEqual({ kind: 'slot', index: 2 });
  });
});

describe('targetKey', () => {
  it('names badge cells for data attributes', () => {
    expect(targetKey({ kind: 'slot', index: 2 })).toBe('slot-2');
    expect(targetKey({ kind: 'extra', index: 0 })).toBe('extra-0');
    expect(targetKey({ kind: 'lock' })).toBe('lock');
  });
});

describe('syllables on the badge', () => {
  it('puts syllable letters and word plates into their slots', () => {
    expect(badgeTarget({ type: 'syllable', syllable: 'МА' }, [letter('М')], letter('А'))).toEqual({ kind: 'slot', index: 1 });
    expect(badgeTarget({ type: 'readWord', syllables: ['ЛУ', 'НА'] }, [plate('ЛУ')], plate('НА'))).toEqual({
      kind: 'slot',
      index: 1,
    });
    expect(badgeTarget({ type: 'readWord', syllables: ['ЛУ', 'НА'] }, [], letter('А'))).toBeNull();
  });

  it('blinks the first wrong plate or the extra one', () => {
    const want = ['ЛИ', 'СА'];
    const task: Task = { type: 'readWord', syllables: want };
    const reason = (got: string[]): Reason => ({ kind: 'wrongSyllables', got, want });
    expect(blame(task, [plate('ЛУ')], reason(['ЛУ']))).toEqual({ kind: 'slot', index: 0 });
    expect(blame(task, [plate('ЛИ')], reason(['ЛИ']))).toEqual({ kind: 'slot', index: 1 });
    expect(blame(task, ['ЛИ', 'СА', 'ЛУ'].map(plate), reason(['ЛИ', 'СА', 'ЛУ']))).toEqual({ kind: 'extra', index: 0 });
  });

  it('handles a word of three plates (district 7): third slot, then extra; blinks the missing third', () => {
    const want = ['МА', 'ЛИ', 'НА'];
    const task: Task = { type: 'readWord', syllables: want };
    expect(badgeTarget(task, [plate('МА'), plate('ЛИ')], plate('НА'))).toEqual({ kind: 'slot', index: 2 });
    expect(badgeTarget(task, want.map(plate), plate('МИ'))).toEqual({ kind: 'extra', index: 0 });
    const reason = (got: string[]): Reason => ({ kind: 'wrongSyllables', got, want });
    expect(blame(task, [plate('МА'), plate('ЛИ')], reason(['МА', 'ЛИ']))).toEqual({ kind: 'slot', index: 2 });
    expect(blame(task, [plate('МА'), plate('МИ')], reason(['МА', 'МИ']))).toEqual({ kind: 'slot', index: 1 });
  });

  it('blinks the wrong vowel of a syllable', () => {
    const task = { type: 'syllable', syllable: 'МА' } as const;
    expect(blame(task, [letter('М'), letter('О')], { kind: 'wrongWord', got: 'МО', want: 'МА' })).toEqual({
      kind: 'slot',
      index: 1,
    });
  });
});

describe('mergesInto', () => {
  const task = { type: 'syllable', syllable: 'МА' } as const;
  it('merges the letters into a plate when the vowel completes the syllable', () => {
    expect(mergesInto(task, [letter('М')], letter('А'))).toBe('МА');
  });

  it('does not merge a wrong or an unfinished syllable', () => {
    expect(mergesInto(task, [], letter('М'))).toBeNull();
    expect(mergesInto(task, [letter('М')], letter('О'))).toBeNull();
    expect(mergesInto(task, [letter('А')], letter('М'))).toBeNull();
    expect(mergesInto({ type: 'buildWord', word: 'МА' }, [letter('М')], letter('А'))).toBeNull();
  });
});

describe('district 9: berries in order and the arch (§4.8)', () => {
  const berry = (dots: number): Item => ({ kind: 'berry', at, dots });
  const arch: Item = { kind: 'arch', at };
  const task: Task = { type: 'collectInOrder', count: 3 };

  it('a berry flies into the next cell, a fourth one to an extra cell; the arch to its badge', () => {
    expect(badgeTarget(task, [], berry(2))).toEqual({ kind: 'slot', index: 0 });
    expect(badgeTarget(task, [berry(1), arch], berry(2))).toEqual({ kind: 'slot', index: 1 });
    expect(badgeTarget(task, [berry(1), berry(2), berry(3)], berry(1))).toEqual({ kind: 'extra', index: 0 });
    expect(badgeTarget({ type: 'reach' }, [], arch)).toEqual({ kind: 'arch' });
    expect(targetKey({ kind: 'arch' })).toBe('arch');
  });

  it('blames the first berry out of order, the empty cell, or the arch', () => {
    const r = (got: number[]): Reason => ({ kind: 'wrongOrder', got, want: 3 });
    expect(blame(task, [berry(2), berry(1), berry(3)], r([2, 1, 3]))).toEqual({ kind: 'slot', index: 0 });
    expect(blame(task, [berry(1), berry(3)], r([1, 3]))).toEqual({ kind: 'slot', index: 1 });
    expect(blame(task, [berry(1), berry(2)], r([1, 2]))).toEqual({ kind: 'slot', index: 2 });
    expect(blame({ type: 'reach' }, [], { kind: 'arch' })).toEqual({ kind: 'arch' });
  });
});

describe('district 10: digits and baskets (§4.9)', () => {
  const digit = (n: number): Item => ({ kind: 'digit', at, n });
  const basket = (apples: number): Item => ({ kind: 'basket', at, apples });

  it('a digit flies into the next cell, an extra one to an extra cell', () => {
    const task: Task = { type: 'digitOrder', row: [3, 2, 1] };
    expect(badgeTarget(task, [], digit(3))).toEqual({ kind: 'slot', index: 0 });
    expect(badgeTarget(task, [digit(3)], digit(1))).toEqual({ kind: 'slot', index: 1 });
    expect(badgeTarget(task, [digit(3), digit(2), digit(1)], digit(4))).toEqual({ kind: 'extra', index: 0 });
    // С пропуском клеточка одна — место «?».
    expect(badgeTarget({ type: 'digitOrder', row: [1, 2, 3], gap: 2 }, [digit(2)], digit(4))).toEqual({ kind: 'extra', index: 0 });
  });

  it('a basket flies into the one empty basket cell, a second one to an extra cell', () => {
    const task: Task = { type: 'compare', mode: 'more', apples: 3 };
    expect(badgeTarget(task, [], basket(1))).toEqual({ kind: 'slot', index: 0 });
    expect(badgeTarget(task, [basket(3)], basket(1))).toEqual({ kind: 'extra', index: 0 });
  });

  it('blames the first wrong digit, the empty cell, the wrong or missing basket, a second basket', () => {
    const d = (task: Task, got: number[]): Reason => ({
      kind: 'wrongDigits',
      got,
      want: task.type === 'digitOrder' ? (task.gap === undefined ? task.row : [task.gap]) : [],
      gap: task.type === 'digitOrder' && task.gap !== undefined,
    });
    const down: Task = { type: 'digitOrder', row: [3, 2, 1] };
    expect(blame(down, [digit(3), digit(1)], d(down, [3, 1]))).toEqual({ kind: 'slot', index: 1 });
    expect(blame(down, [digit(3)], d(down, [3]))).toEqual({ kind: 'slot', index: 1 });
    const gap: Task = { type: 'digitOrder', row: [1, 2, 3], gap: 2 };
    expect(blame(gap, [digit(4)], d(gap, [4]))).toEqual({ kind: 'slot', index: 0 });
    expect(blame(gap, [digit(2), digit(4)], d(gap, [2, 4]))).toEqual({ kind: 'extra', index: 0 });
    const more: Task = { type: 'compare', mode: 'more', apples: 3 };
    const b = (got: number[]): Reason => ({ kind: 'wrongBasket', got, want: 3, mode: 'more' });
    expect(blame(more, [], b([]))).toEqual({ kind: 'slot', index: 0 });
    expect(blame(more, [basket(1)], b([1]))).toEqual({ kind: 'slot', index: 0 });
    expect(blame(more, [basket(3), basket(1)], b([3, 1]))).toEqual({ kind: 'extra', index: 0 });
  });
});
