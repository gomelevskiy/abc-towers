import { describe, it, expect } from 'vitest';
import { checkLevel, checkTask, orderWanted, prefixViable } from './tasks';
import type { Color, Item, Task } from './types';

const at = { x: 0, y: 0 };
const letter = (l: string): Item => ({ kind: 'letter', at, letter: l });
const picture = (l: string): Item => ({ kind: 'picture', at, letter: l });
const apple: Item = { kind: 'apple', at };

describe('checkTask', () => {
  it('reach is always ok', () => {
    expect(checkTask({ type: 'reach' }, [])).toEqual({ ok: true });
  });

  describe('deliverLetter', () => {
    const task = { type: 'deliverLetter', letter: 'А' } as const;
    it('ok with the right letter', () => {
      expect(checkTask(task, [letter('А')])).toEqual({ ok: true });
    });
    it('missing letter', () => {
      expect(checkTask(task, [])).toEqual({ ok: false, reason: { kind: 'missingLetter', want: 'А' } });
    });
    it('wrong letter', () => {
      expect(checkTask(task, [letter('О')])).toEqual({
        ok: false,
        reason: { kind: 'wrongLetter', got: 'О', want: 'А' },
      });
    });
    it('treats any non-matching letter as wrong, even an empty one', () => {
      expect(checkTask(task, [letter('')])).toEqual({
        ok: false,
        reason: { kind: 'wrongLetter', got: '', want: 'А' },
      });
    });
    it('extra wrong letter alongside the right one', () => {
      expect(checkTask(task, [letter('А'), letter('У')])).toEqual({
        ok: false,
        reason: { kind: 'wrongLetter', got: 'У', want: 'А' },
      });
    });
  });

  describe('firstSound', () => {
    const task = { type: 'firstSound', letter: 'М' } as const;
    it('ok with the right picture', () => {
      expect(checkTask(task, [picture('М')])).toEqual({ ok: true });
    });
    it('missing picture', () => {
      expect(checkTask(task, [])).toEqual({ ok: false, reason: { kind: 'missingPicture', want: 'М' } });
    });
    it('treats any non-matching picture as wrong, even an empty one', () => {
      expect(checkTask(task, [picture('')])).toEqual({
        ok: false,
        reason: { kind: 'wrongPicture', got: '', want: 'М' },
      });
    });
    it('wrong picture', () => {
      expect(checkTask(task, [picture('С')])).toEqual({
        ok: false,
        reason: { kind: 'wrongPicture', got: 'С', want: 'М' },
      });
    });
  });

  describe('buildWord', () => {
    const task = { type: 'buildWord', word: 'МАМА' } as const;
    it('ok when letters are in order', () => {
      expect(checkTask(task, ['М', 'А', 'М', 'А'].map(letter))).toEqual({ ok: true });
    });
    it('wrong order', () => {
      expect(checkTask(task, ['А', 'М', 'М', 'А'].map(letter))).toEqual({
        ok: false,
        reason: { kind: 'wrongWord', got: 'АММА', want: 'МАМА' },
      });
    });
  });

  describe('countApples', () => {
    const task = { type: 'countApples', count: 3 } as const;
    it('ok with exact count', () => {
      expect(checkTask(task, [apple, apple, apple])).toEqual({ ok: true });
    });
    it('wrong count', () => {
      expect(checkTask(task, [apple, apple])).toEqual({
        ok: false,
        reason: { kind: 'wrongCount', got: 2, want: 3 },
      });
    });
  });
});

describe('prefixViable', () => {
  it('reach is always viable', () => {
    expect(prefixViable({ type: 'reach' }, [letter('О'), apple])).toBe(true);
  });
  it('deliverLetter: no wrong letter so far', () => {
    const task = { type: 'deliverLetter', letter: 'А' } as const;
    expect(prefixViable(task, [])).toBe(true);
    expect(prefixViable(task, [letter('А'), apple])).toBe(true);
    expect(prefixViable(task, [letter('А'), letter('О')])).toBe(false);
  });
  it('firstSound: no wrong picture so far', () => {
    const task = { type: 'firstSound', letter: 'М' } as const;
    expect(prefixViable(task, [picture('М'), letter('О')])).toBe(true);
    expect(prefixViable(task, [picture('С')])).toBe(false);
  });
  it('buildWord: letters so far are a prefix of the word', () => {
    const task = { type: 'buildWord', word: 'МАМА' } as const;
    expect(prefixViable(task, [])).toBe(true);
    expect(prefixViable(task, ['М', 'А'].map(letter))).toBe(true);
    expect(prefixViable(task, ['А'].map(letter))).toBe(false);
    expect(prefixViable(task, ['М', 'А', 'М', 'А', 'М'].map(letter))).toBe(false);
  });
  it('countApples: not more than needed', () => {
    const task = { type: 'countApples', count: 2 } as const;
    expect(prefixViable(task, [apple, apple])).toBe(true);
    expect(prefixViable(task, [apple, apple, apple])).toBe(false);
  });
});

describe('pattern', () => {
  const flower = (color: Color): Item => ({ kind: 'flower', at, color });
  const task: Task = { type: 'pattern', colors: ['red', 'blue', 'red', 'blue'] };
  it('ok when flowers follow the whole pattern', () => {
    expect(checkTask(task, [flower('red'), flower('blue'), flower('red'), flower('blue')])).toEqual({ ok: true });
  });
  it('fails on the missing last flower, wrong order or an extra flower', () => {
    const want = { ok: false, reason: { kind: 'wrongPattern', want: ['red', 'blue', 'red', 'blue'] } };
    expect(checkTask(task, [flower('red'), flower('blue'), flower('red')])).toEqual(want);
    expect(checkTask(task, [flower('red'), flower('blue'), flower('red'), flower('red')])).toEqual(want);
    expect(
      checkTask(task, [flower('red'), flower('blue'), flower('red'), flower('blue'), flower('red')]),
    ).toEqual(want);
  });
  it('is viable while flowers are a prefix of the pattern', () => {
    expect(prefixViable(task, [flower('red'), letter('А')])).toBe(true);
    expect(prefixViable(task, [flower('blue')])).toBe(false);
  });
});

describe('checkLevel', () => {
  const key: Item = { kind: 'key', at };
  it('needs the key behind a locked gate', () => {
    expect(checkLevel({ task: { type: 'reach' }, locked: true, items: [] }, [])).toEqual({
      ok: false,
      reason: { kind: 'locked' },
    });
    expect(checkLevel({ task: { type: 'reach' }, locked: true, items: [] }, [key])).toEqual({ ok: true });
  });
  it('checks the task after the gate', () => {
    expect(checkLevel({ task: { type: 'deliverLetter', letter: 'А' }, locked: true, items: [] }, [key])).toEqual({
      ok: false,
      reason: { kind: 'missingLetter', want: 'А' },
    });
  });
  it('ignores the key on an open level', () => {
    expect(checkLevel({ task: { type: 'reach' }, items: [] }, [])).toEqual({ ok: true });
  });
});

describe('syllable', () => {
  const task: Task = { type: 'syllable', syllable: 'МА' };
  it('needs the consonant, then the vowel, and nothing extra', () => {
    expect(checkTask(task, [letter('М'), letter('А')])).toEqual({ ok: true });
    expect(checkTask(task, [letter('А'), letter('М')])).toEqual({
      ok: false,
      reason: { kind: 'wrongWord', got: 'АМ', want: 'МА' },
    });
    expect(checkTask(task, [letter('М'), letter('О')])).toEqual({
      ok: false,
      reason: { kind: 'wrongWord', got: 'МО', want: 'МА' },
    });
    expect(checkTask(task, [letter('М'), letter('А'), letter('А')])).toEqual({
      ok: false,
      reason: { kind: 'wrongWord', got: 'МАА', want: 'МА' },
    });
  });
  it('is viable while the letters are a prefix of the syllable', () => {
    expect(prefixViable(task, [letter('М')])).toBe(true);
    expect(prefixViable(task, [letter('А')])).toBe(false);
  });
});

describe('readWord', () => {
  const task: Task = { type: 'readWord', syllables: ['ЛУ', 'НА'] };
  const plate = (s: string): Item => ({ kind: 'syllable', at, syllable: s });
  it('needs the plates in order, exactly', () => {
    expect(checkTask(task, [plate('ЛУ'), plate('НА')])).toEqual({ ok: true });
    expect(checkTask(task, [plate('НА'), plate('ЛУ')])).toEqual({
      ok: false,
      reason: { kind: 'wrongSyllables', got: ['НА', 'ЛУ'], want: ['ЛУ', 'НА'] },
    });
    expect(checkTask(task, [plate('ЛУ')])).toEqual({
      ok: false,
      reason: { kind: 'wrongSyllables', got: ['ЛУ'], want: ['ЛУ', 'НА'] },
    });
    expect(checkTask(task, [plate('ЛУ'), plate('НА'), plate('НА')])).toEqual({
      ok: false,
      reason: { kind: 'wrongSyllables', got: ['ЛУ', 'НА', 'НА'], want: ['ЛУ', 'НА'] },
    });
  });
  it('ignores other items', () => {
    expect(checkTask(task, [plate('ЛУ'), apple, plate('НА')])).toEqual({ ok: true });
  });
  it('is viable while the plates are a prefix of the word', () => {
    expect(prefixViable(task, [plate('ЛУ')])).toBe(true);
    expect(prefixViable(task, [plate('НА')])).toBe(false);
    expect(prefixViable(task, [plate('ЛУ'), plate('НА'), plate('НА')])).toBe(false);
  });
});

describe('collectInOrder: berries with dots (§4.8)', () => {
  const berry = (dots: number): Item => ({ kind: 'berry', at, dots });
  const task: Task = { type: 'collectInOrder', count: 3 };
  it('needs 1, 2, 3 dots in this order and nothing extra', () => {
    expect(checkTask(task, [berry(1), berry(2), berry(3)])).toEqual({ ok: true });
    expect(checkTask(task, [berry(2), berry(1), berry(3)])).toEqual({ ok: false, reason: { kind: 'wrongOrder', got: [2, 1, 3], want: 3 } });
    expect(checkTask(task, [berry(1), berry(2)])).toEqual({ ok: false, reason: { kind: 'wrongOrder', got: [1, 2], want: 3 } });
    expect(checkTask(task, [])).toEqual({ ok: false, reason: { kind: 'wrongOrder', got: [], want: 3 } });
    expect(checkTask({ type: 'collectInOrder', count: 2 }, [berry(1), berry(2), berry(3)])).toEqual({
      ok: false,
      reason: { kind: 'wrongOrder', got: [1, 2, 3], want: 2 },
    });
  });
  it('ignores other things on the way', () => {
    expect(checkTask(task, [berry(1), apple, berry(2), berry(3)])).toEqual({ ok: true });
  });
  it('a prefix is viable only while it goes 1, 2, …', () => {
    expect(prefixViable(task, [berry(1)])).toBe(true);
    expect(prefixViable(task, [berry(1), berry(2), berry(3)])).toBe(true);
    expect(prefixViable(task, [berry(2)])).toBe(false);
    expect(prefixViable({ type: 'collectInOrder', count: 2 }, [berry(1), berry(2), berry(3)])).toBe(false);
  });
});

describe('checkLevel: the arch on the way (§4.8)', () => {
  const arch: Item = { kind: 'arch', at: { x: 2, y: 0 } };
  const key: Item = { kind: 'key', at };
  it('needs the arch when the level has one', () => {
    expect(checkLevel({ task: { type: 'reach' }, items: [arch] }, [])).toEqual({ ok: false, reason: { kind: 'arch' } });
    expect(checkLevel({ task: { type: 'reach' }, items: [arch] }, [arch])).toEqual({ ok: true });
  });
  it('checks the gate first, the task last', () => {
    expect(checkLevel({ task: { type: 'reach' }, locked: true, items: [arch, key] }, [])).toEqual({ ok: false, reason: { kind: 'locked' } });
    expect(checkLevel({ task: { type: 'collectInOrder', count: 2 }, items: [arch] }, [arch])).toEqual({
      ok: false,
      reason: { kind: 'wrongOrder', got: [], want: 2 },
    });
  });
});

describe('digitOrder: digits 1–5 in a row (§4.9)', () => {
  const digit = (n: number): Item => ({ kind: 'digit', at, n });
  const wrong = (got: number[], want: number[], gap = false) => ({ ok: false, reason: { kind: 'wrongDigits', got, want, gap } });

  it('forward: 1, 2, 3 in this order and nothing extra', () => {
    const task: Task = { type: 'digitOrder', row: [1, 2, 3] };
    expect(checkTask(task, [digit(1), digit(2), digit(3)])).toEqual({ ok: true });
    expect(checkTask(task, [digit(1), digit(3), digit(2)])).toEqual(wrong([1, 3, 2], [1, 2, 3]));
    expect(checkTask(task, [digit(1), digit(2)])).toEqual(wrong([1, 2], [1, 2, 3]));
    expect(checkTask(task, [])).toEqual(wrong([], [1, 2, 3]));
    expect(checkTask(task, [digit(1), apple, digit(2), digit(3)])).toEqual({ ok: true });
  });

  it('countdown: 3, 2, 1', () => {
    const task: Task = { type: 'digitOrder', row: [3, 2, 1] };
    expect(checkTask(task, [digit(3), digit(2), digit(1)])).toEqual({ ok: true });
    expect(checkTask(task, [digit(1), digit(2), digit(3)])).toEqual(wrong([1, 2, 3], [3, 2, 1]));
    expect(prefixViable(task, [digit(3)])).toBe(true);
    expect(prefixViable(task, [digit(1)])).toBe(false);
  });

  it('a gap: only the missing digit, a decoy is wrong', () => {
    const task: Task = { type: 'digitOrder', row: [1, 2, 3], gap: 2 };
    expect(checkTask(task, [digit(2)])).toEqual({ ok: true });
    expect(checkTask(task, [digit(4)])).toEqual(wrong([4], [2], true));
    expect(checkTask(task, [])).toEqual(wrong([], [2], true));
    expect(checkTask(task, [digit(2), digit(4)])).toEqual(wrong([2, 4], [2], true));
    expect(prefixViable(task, [digit(2)])).toBe(true);
    expect(prefixViable(task, [digit(1)])).toBe(false);
    expect(prefixViable(task, [digit(2), digit(4)])).toBe(false);
  });

  it('orderWanted: berries 1…count and digits share one rule', () => {
    expect(orderWanted({ type: 'collectInOrder', count: 3 })).toEqual({ kind: 'berry', want: [1, 2, 3] });
    expect(orderWanted({ type: 'digitOrder', row: [3, 2, 1] })).toEqual({ kind: 'digit', want: [3, 2, 1] });
    expect(orderWanted({ type: 'digitOrder', row: [1, 2, 3], gap: 2 })).toEqual({ kind: 'digit', want: [2] });
    expect(orderWanted({ type: 'reach' })).toBeNull();
  });
});

describe('compare: the basket with more / fewer / as many apples (§4.9)', () => {
  const basket = (apples: number): Item => ({ kind: 'basket', at, apples });
  const task: Task = { type: 'compare', mode: 'more', apples: 3 };
  const wrong = (got: number[], mode = 'more') => ({ ok: false, reason: { kind: 'wrongBasket', got, want: 3, mode } });

  it('needs exactly the one right basket', () => {
    expect(checkTask(task, [basket(3)])).toEqual({ ok: true });
    expect(checkTask(task, [basket(1)])).toEqual(wrong([1]));
    expect(checkTask(task, [])).toEqual(wrong([]));
    expect(checkTask(task, [basket(3), basket(1)])).toEqual(wrong([3, 1]));
    expect(checkTask({ type: 'compare', mode: 'same', apples: 3 }, [basket(2)])).toEqual(wrong([2], 'same'));
  });

  it('is viable while every basket taken is the right one, and only one', () => {
    expect(prefixViable(task, [])).toBe(true);
    expect(prefixViable(task, [basket(3)])).toBe(true);
    expect(prefixViable(task, [basket(1)])).toBe(false);
    expect(prefixViable(task, [basket(3), basket(3)])).toBe(false);
  });
});
