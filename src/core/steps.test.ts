import { describe, it, expect } from 'vitest';
import { cardsOf, fewestCards, hintCards, searchCards, solveCards, walkLength } from './steps';
import { makeLevel } from './fixtures';
import { expand, type Block } from './program';
import { isSolved } from './fix';
import type { Dir, Level } from './types';

const card = (dir: Dir, n: number): Block => ({ kind: 'dir', dir, n });
const meter = (over: Partial<Level> = {}) => makeLevel({ stepCounts: true, ...over });

describe('cardsOf: a path as the fewest cards', () => {
  it('folds a run of one direction into one card, at most 5 steps each', () => {
    expect(cardsOf(['right', 'right', 'right', 'up', 'up'])).toEqual([card('right', 3), card('up', 2)]);
    expect(cardsOf(Array<Dir>(7).fill('right'))).toEqual([card('right', 5), card('right', 2)]);
    expect(cardsOf([])).toEqual([]);
  });
});

describe('solveCards: the fewest cards, not the fewest cells', () => {
  it('one card along a straight road', () => {
    expect(solveCards(meter())).toEqual([card('right', 3)]);
    expect(fewestCards(meter())).toBe(1);
  });

  it('two cards round a corner', () => {
    const l = meter({ start: { x: 0, y: 2 }, castle: { x: 2, y: 0 }, obstacles: [{ x: 0, y: 1 }] });
    expect(solveCards(l)).toEqual([card('right', 2), card('up', 2)]);
  });

  it('three cards round a tree in the middle', () => {
    const l = meter({ cols: 5, castle: { x: 4, y: 1 }, obstacles: [{ x: 2, y: 1 }] });
    const sol = solveCards(l)!;
    expect(sol).toHaveLength(3);
    expect(isSolved(l, expand(sol))).toBe(true);
  });

  it('prefers a longer road of fewer cards to a short staircase', () => {
    // 4×4, старт (0,3), замок (3,0): лесенка — 6 карточек, а «↑3 →3» — две при тех же 6 клетках.
    const l = meter({ cols: 4, rows: 4, start: { x: 0, y: 3 }, castle: { x: 3, y: 0 } });
    expect(fewestCards(l)).toBe(2);
    // Короткий путь закрыт деревьями, кроме лесенки? Тогда больше карточек.
    const stairs = meter({
      cols: 3, rows: 3, start: { x: 0, y: 2 }, castle: { x: 2, y: 0 },
      obstacles: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 2 }],
    });
    expect(solveCards(stairs)).toEqual([card('right', 1), card('up', 1), card('right', 1), card('up', 1)]);
  });

  it('a long road needs a second card past 5 steps', () => {
    expect(fewestCards(meter({ cols: 8, castle: { x: 7, y: 1 } }))).toBe(2);
  });

  it('collects the task items on the way: digits in order, apples by count, the key', () => {
    const digits = meter({
      cols: 5, rows: 4, start: { x: 0, y: 3 }, castle: { x: 4, y: 0 },
      items: [
        { kind: 'digit', at: { x: 2, y: 3 }, n: 1 },
        { kind: 'digit', at: { x: 2, y: 1 }, n: 2 },
      ],
      task: { type: 'digitOrder', row: [1, 2] },
    });
    expect(solveCards(digits)).toEqual([card('right', 2), card('up', 3), card('right', 2)]);

    const locked = meter({ rows: 3, locked: true, items: [{ kind: 'key', at: { x: 1, y: 0 } }] });
    const sol = solveCards(locked)!;
    expect(isSolved(locked, expand(sol))).toBe(true);
    expect(sol).toHaveLength(3);
  });

  it('never walks past the castle inside one card', () => {
    // Замок (2,1) посреди ряда: «→3» не годится, только «→2».
    expect(solveCards(meter({ castle: { x: 2, y: 1 } }))).toEqual([card('right', 2)]);
  });

  it('continues a laid prefix and returns the whole program; null for a dead prefix', () => {
    const l = meter({ start: { x: 0, y: 2 }, castle: { x: 3, y: 2 } });
    expect(solveCards(l, [card('up', 1)])).toEqual([card('up', 1), card('right', 3), card('down', 1)]);
    const blocked = meter({ obstacles: [{ x: 1, y: 0 }, { x: 1, y: 2 }] });
    expect(solveCards(blocked, [card('up', 1)])).toBeNull();
  });

  it('null when there is no way at all', () => {
    expect(solveCards(meter({ obstacles: [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }] }))).toBeNull();
  });
});

describe('hintCards: the next card whole', () => {
  it('names the arrow and the number of the next card', () => {
    expect(hintCards(meter(), [])).toEqual({ kind: 'card', dir: 'right', n: 3 });
  });

  it('says done when the strip already reaches the castle with the task', () => {
    expect(hintCards(meter(), [card('right', 3)])).toEqual({ kind: 'done' });
  });

  it('a dead end: take off whole cards, the cell is the first one to go', () => {
    const blocked = meter({ obstacles: [{ x: 1, y: 0 }, { x: 1, y: 2 }] });
    // «↑1» уводит в угол: снять одну карточку (1 шаг), убрать клетку (0,0).
    expect(hintCards(blocked, [card('up', 1)])).toEqual({ kind: 'undo', remove: 1, cell: { x: 0, y: 0 } });
    const l = meter({ cols: 5, rows: 3, castle: { x: 4, y: 1 }, obstacles: [{ x: 3, y: 0 }, { x: 3, y: 2 }] });
    // «→2 ↑1 ←2» — тупик; снимается до «→2» (две карточки, 3 шага).
    expect(hintCards(l, [card('right', 2), card('up', 1), card('left', 2)])).toEqual({ kind: 'undo', remove: 3, cell: { x: 2, y: 0 } });
  });

  it('a strip that is not the fewest still gets a next card (only the tail is optimised)', () => {
    expect(hintCards(meter(), [card('right', 1)])).toEqual({ kind: 'card', dir: 'right', n: 2 });
  });
});

describe('too many steps (§4.10): the run shows it', () => {
  it('walkLength walks past the castle but stops at an edge, a tree or its own trail', () => {
    const l = meter({ castle: { x: 2, y: 1 } });
    expect(walkLength(l, ['right', 'right', 'right'])).toBe(3);
    expect(walkLength(l, ['right', 'right', 'right', 'right'])).toBe(3);
    expect(walkLength(meter({ obstacles: [{ x: 2, y: 1 }] }), ['right', 'right', 'right'])).toBe(1);
    expect(walkLength(l, ['right', 'left'])).toBe(1);
  });

  it('💡 after an overstepping or a past-the-castle card asks to take it off', () => {
    const l = meter({ start: { x: 0, y: 2 }, castle: { x: 2, y: 0 }, obstacles: [{ x: 0, y: 1 }] });
    expect(hintCards(l, [card('right', 5)])).toMatchObject({ kind: 'undo', remove: 5 });
    expect(hintCards(l, [card('right', 2), card('up', 3)])).toMatchObject({ kind: 'undo', remove: 3, cell: { x: 2, y: 1 } });
    // Недобор — не ошибка: подсказка просто продолжает.
    expect(hintCards(l, [card('right', 1)])).toEqual({ kind: 'card', dir: 'up', n: 2 });
  });

  it('the undo cell stays on the board even when the card runs off it', () => {
    const l = meter();
    const h = hintCards(l, [card('up', 4)]);
    expect(h).toMatchObject({ kind: 'undo', remove: 4 });
    if (h.kind === 'undo') {
      expect(h.cell.y).toBeGreaterThanOrEqual(0);
      expect(h.cell.x).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('the node budget is not «no way»', () => {
  const l = meter({ cols: 6, rows: 4, start: { x: 0, y: 3 }, castle: { x: 5, y: 0 }, obstacles: [{ x: 2, y: 3 }] });

  it('searchCards tells an exhausted budget from a dead end', () => {
    expect(searchCards(l, [], 1).kind).toBe('exhausted');
    expect(searchCards(l).kind).toBe('found');
    expect(searchCards(meter({ obstacles: [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }] })).kind).toBe('none');
  });

  it('out of budget: fewestCards falls back to a real solution, 💡 still gives a card, never a false dead end', () => {
    expect(fewestCards(l, 1)).toBeGreaterThanOrEqual(fewestCards(l)!);
    expect(Number.isFinite(fewestCards(l, 1)!)).toBe(true);
    expect(hintCards(l, [], 1).kind).toBe('card');
    expect(hintCards(l, [card('right', 1)], 1).kind).toBe('card');
  });
});
