import { describe, it, expect } from 'vitest';
import { solve, hint } from './solver';
import { makeLevel } from './fixtures';
import { pathCells } from './path';
import { checkTask } from './tasks';
import { collected, run } from './run';
import type { Level } from './types';

const letterLevel = makeLevel({
  items: [{ kind: 'letter', at: { x: 1, y: 0 }, letter: 'А' }],
  task: { type: 'deliverLetter', letter: 'А' },
});

describe('solve', () => {
  it('finds the straight shortest path', () => {
    expect(solve(makeLevel())).toEqual(['right', 'right', 'right']);
  });

  it('goes around obstacles', () => {
    expect(solve(makeLevel({ obstacles: [{ x: 1, y: 1 }] }))).toHaveLength(5);
  });

  it('detours through the required letter', () => {
    const sol = solve(letterLevel)!;
    expect(sol).toHaveLength(5);
    expect(checkTask(letterLevel.task, collected(run(letterLevel, sol)))).toEqual({ ok: true });
  });

  it('avoids a wrong letter on the straight line', () => {
    const level = makeLevel({
      items: [
        { kind: 'letter', at: { x: 1, y: 1 }, letter: 'О' },
        { kind: 'letter', at: { x: 1, y: 2 }, letter: 'А' },
      ],
      task: { type: 'deliverLetter', letter: 'А' },
    });
    const sol = solve(level)!;
    expect(sol).toHaveLength(5);
    expect(pathCells(level, sol)).not.toContainEqual({ x: 1, y: 1 });
  });

  it('returns null when the castle is walled off', () => {
    const level = makeLevel({ obstacles: [{ x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 2 }] });
    expect(solve(level)).toBeNull();
  });

  it('keeps the given prefix', () => {
    const sol = solve(makeLevel(), ['up'])!;
    expect(sol[0]).toBe('up');
    expect(sol).toHaveLength(5);
  });
});

describe('hint', () => {
  it('suggests the next step', () => {
    expect(hint(makeLevel(), [])).toEqual({ kind: 'step', dir: 'right' });
  });

  it('suggests removing the last cell when the path cannot succeed', () => {
    expect(hint(letterLevel, ['right', 'right'])).toEqual({ kind: 'undo', remove: 1, cell: { x: 2, y: 1 } });
  });

  it('points at the first cell to remove when several steps must go', () => {
    // С (1,2) букву А на (1,0) уже не взять и не уйти к замку; с (1,1) — можно.
    expect(hint(letterLevel, ['right', 'down', 'right'])).toEqual({
      kind: 'undo',
      remove: 2,
      cell: { x: 1, y: 2 },
    });
  });

  it('suggests undo when a complete path fails the task', () => {
    expect(hint(letterLevel, ['right', 'right', 'right'])).toEqual({
      kind: 'undo',
      remove: 2,
      cell: { x: 2, y: 1 },
    });
  });

  it('points at a picked wrong letter', () => {
    const level = makeLevel({
      items: [
        { kind: 'letter', at: { x: 1, y: 1 }, letter: 'О' },
        { kind: 'letter', at: { x: 1, y: 2 }, letter: 'А' },
      ],
      task: { type: 'deliverLetter', letter: 'А' },
    });
    expect(hint(level, ['right', 'right'])).toEqual({ kind: 'undo', remove: 2, cell: { x: 1, y: 1 } });
  });

  it('reports done for a complete correct path', () => {
    expect(hint(makeLevel(), ['right', 'right', 'right'])).toEqual({ kind: 'done' });
  });
});

describe('solve a pattern', () => {
  const level = makeLevel({
    cols: 5,
    start: { x: 0, y: 1 },
    castle: { x: 4, y: 1 },
    items: [
      { kind: 'flower', at: { x: 1, y: 1 }, color: 'red' },
      { kind: 'flower', at: { x: 2, y: 1 }, color: 'red' },
      { kind: 'flower', at: { x: 2, y: 0 }, color: 'blue' },
      { kind: 'flower', at: { x: 3, y: 0 }, color: 'red' },
    ],
    task: { type: 'pattern', colors: ['red', 'blue', 'red'] },
  });
  it('collects flowers in the pattern order', () => {
    const sol = solve(level)!;
    expect(checkTask(level.task, collected(run(level, sol)))).toEqual({ ok: true });
    expect(pathCells(level, sol)).not.toContainEqual({ x: 2, y: 1 });
  });
});

describe('solve with a key', () => {
  const locked = makeLevel({ locked: true, items: [{ kind: 'key', at: { x: 0, y: 2 } }] });
  it('goes for the key first', () => {
    const sol = solve(locked)!;
    expect(sol).toHaveLength(5);
    expect(pathCells(locked, sol)).toContainEqual({ x: 0, y: 2 });
  });
  it('returns null without a reachable key', () => {
    expect(solve(makeLevel({ locked: true }))).toBeNull();
  });
  it('hints toward the key', () => {
    expect(hint(locked, [])).toEqual({ kind: 'step', dir: 'down' });
  });
});

describe('solve syllables', () => {
  // Гласная (или вторая плашка) лежит на прямой (1,1), первая — над ней (1,0): прямо идти нельзя.
  it('takes the consonant before the vowel', () => {
    const level = makeLevel({
      items: [
        { kind: 'letter', at: { x: 1, y: 1 }, letter: 'А' },
        { kind: 'letter', at: { x: 1, y: 0 }, letter: 'М' },
      ],
      task: { type: 'syllable', syllable: 'МА' },
    });
    expect(solve(level)).toEqual(['up', 'right', 'down', 'right', 'right']);
  });

  it('reads the plates in order', () => {
    const level = makeLevel({
      items: [
        { kind: 'syllable', at: { x: 1, y: 1 }, syllable: 'НА' },
        { kind: 'syllable', at: { x: 1, y: 0 }, syllable: 'ЛУ' },
      ],
      task: { type: 'readWord', syllables: ['ЛУ', 'НА'] },
    });
    expect(solve(level)).toEqual(['up', 'right', 'down', 'right', 'right']);
  });
});

describe('solve with a deck of cards (§4.8)', () => {
  const corner = makeLevel({ cols: 4, rows: 3, start: { x: 0, y: 2 }, castle: { x: 3, y: 0 } });

  it('uses only the cards of the deck', () => {
    expect(solve({ ...corner, deck: ['right', 'right', 'right', 'up'] })).toBeNull();
    const sol = solve({ ...corner, deck: ['up', 'right', 'up', 'right', 'right'] })!;
    expect(sol).toHaveLength(5);
    expect(sol.filter((d) => d === 'up')).toHaveLength(2);
  });

  it('never needs the spare card', () => {
    const sol = solve({ ...corner, deck: ['up', 'right', 'up', 'right', 'right', 'left'] })!;
    expect(sol).toHaveLength(5);
    expect(sol).not.toContain('left');
  });

  it('the detour needs both ↑ and ↓ cards', () => {
    // Дерево на прямой: обход сверху или снизу — нужны ↑ и ↓; с двумя ↑ и без ↓ не обойти.
    const level = makeLevel({ obstacles: [{ x: 2, y: 1 }], deck: ['right', 'right', 'right', 'up', 'down'] });
    const sol = solve(level)!;
    expect(sol).toHaveLength(5);
    expect(solve({ ...level, deck: ['right', 'right', 'right', 'up', 'up'] })).toBeNull();
  });

  it('with 🔁 in the deck: a staircase from → ↑ 🔁', () => {
    const level = makeLevel({ cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, deck: ['right', 'up', 'repeat'] });
    const sol = solve(level)!;
    expect(sol).toHaveLength(6);
    expect(sol.every((d, i) => d === sol[i % 2])).toBe(true);
  });

  it('hint counts the cards already in the strip, a frame is undone as a whole', () => {
    const level = makeLevel({ cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, deck: ['right', 'up', 'repeat'] });
    const frame = { kind: 'repeat' as const, pattern: ['right', 'up'] as ('right' | 'up')[], times: 2 };
    expect(hint(level, ['right', 'up', 'right', 'up'], [frame])).toEqual({ kind: 'undo', remove: 4, cell: { x: 1, y: 3 } });
    expect(hint(level, ['right'], [{ kind: 'dir', dir: 'right' }])).toMatchObject({ kind: 'undo', remove: 1 });
    expect(hint(level, [], [])).toMatchObject({ kind: 'repeat', times: 3 });
  });
});

describe('solve: berries in order and the arch (§4.8)', () => {
  it('takes berry 1 before berry 2, even when 2 is nearer', () => {
    const level = makeLevel({
      cols: 5,
      rows: 3,
      start: { x: 0, y: 1 },
      castle: { x: 4, y: 1 },
      items: [
        { kind: 'berry', at: { x: 1, y: 1 }, dots: 2 },
        { kind: 'berry', at: { x: 1, y: 0 }, dots: 1 },
      ],
      task: { type: 'collectInOrder', count: 2 },
    });
    const sol = solve(level)!;
    const dots = collected(run(level, sol)).flatMap((i) => (i.kind === 'berry' ? [i.dots] : []));
    expect(dots).toEqual([1, 2]);
    expect(sol.length).toBeGreaterThan(4);
  });

  it('goes through the arch rather than straight to the castle', () => {
    const level = makeLevel({ cols: 5, rows: 3, start: { x: 0, y: 1 }, castle: { x: 4, y: 1 }, items: [{ kind: 'arch', at: { x: 2, y: 0 } }] });
    const sol = solve(level)!;
    expect(sol).toHaveLength(6);
    expect(pathCells(level, sol)).toContainEqual({ x: 2, y: 0 });
  });
});

describe('solve: an item on the castle cell', () => {
  it('an arch right on the castle is passed by the last step', () => {
    const level = makeLevel({ items: [{ kind: 'arch', at: { x: 3, y: 1 } }] });
    expect(solve(level)).toEqual(['right', 'right', 'right']);
  });
});

describe('hint with a 🔁 deck leads to a solution the basket can build', () => {
  const level = makeLevel({ cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 }, deck: ['right', 'up', 'repeat'] });
  it('asks for the 🔁 card when a plain card would strand the child', () => {
    const h = hint(level, [], []);
    expect(h).toMatchObject({ kind: 'repeat', times: 3 });
    expect(h.kind === 'repeat' && h.pattern).toHaveLength(2);
  });
  it('after a plain → it asks to take it back', () => {
    expect(hint(level, ['right'], [{ kind: 'dir', dir: 'right' }])).toMatchObject({ kind: 'undo', remove: 1 });
  });
  it('a plain card is fine when the deck allows it', () => {
    const plain = { ...level, deck: ['right', 'right', 'right', 'up', 'up', 'up', 'repeat'] as Level['deck'] };
    expect(hint(plain, [], [])).toMatchObject({ kind: 'step' });
  });
});

describe('solve: the counting meadow (§4.9)', () => {
  const field = { cols: 5, rows: 3, start: { x: 0, y: 1 }, castle: { x: 4, y: 1 } };
  const numbers = (level: Level, sol: Parameters<typeof run>[1]) =>
    collected(run(level, sol)).flatMap((i) => (i.kind === 'digit' ? [i.n] : i.kind === 'basket' ? [i.apples] : []));

  it('a countdown goes around the 1 lying on the straight way', () => {
    const level = makeLevel({
      ...field,
      items: [
        { kind: 'digit', at: { x: 1, y: 0 }, n: 3 },
        { kind: 'digit', at: { x: 2, y: 2 }, n: 2 },
        { kind: 'digit', at: { x: 3, y: 1 }, n: 1 },
      ],
      task: { type: 'digitOrder', row: [3, 2, 1] },
    });
    const sol = solve(level)!;
    expect(numbers(level, sol)).toEqual([3, 2, 1]);
    expect(sol).toHaveLength(8);
  });

  it('a gap takes the missing 2, not the decoy 4', () => {
    const level = makeLevel({
      ...field,
      items: [
        { kind: 'digit', at: { x: 2, y: 1 }, n: 4 },
        { kind: 'digit', at: { x: 2, y: 0 }, n: 2 },
      ],
      task: { type: 'digitOrder', row: [1, 2, 3], gap: 2 },
    });
    expect(numbers(level, solve(level)!)).toEqual([2]);
  });

  it('«more» passes the bigger basket and skips the smaller one on the straight way', () => {
    const level = makeLevel({
      ...field,
      items: [
        { kind: 'basket', at: { x: 2, y: 1 }, apples: 1 },
        { kind: 'basket', at: { x: 2, y: 2 }, apples: 3 },
      ],
      task: { type: 'compare', mode: 'more', apples: 3 },
    });
    const sol = solve(level)!;
    expect(numbers(level, sol)).toEqual([3]);
    expect(sol).toHaveLength(6);
    // 💡 с пустой ленты не ведёт прямо в меньшую корзинку.
    const h = hint(level, ['right']);
    expect(h).toMatchObject({ kind: 'step' });
    expect(h.kind === 'step' && h.dir).not.toBe('right');
  });
});
