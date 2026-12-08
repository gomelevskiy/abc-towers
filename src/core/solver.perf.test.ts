import { describe, it, expect } from 'vitest';
import { solve, hint } from './solver';
import { makeLevel } from './fixtures';
import type { Level } from './types';

const open = (over: Partial<Level>): Level =>
  makeLevel({ cols: 7, rows: 5, start: { x: 0, y: 2 }, castle: { x: 6, y: 2 }, ...over });

function timed<T>(fn: () => T): { value: T; ms: number } {
  const t0 = performance.now();
  const value = fn();
  return { value, ms: performance.now() - t0 };
}

describe('solver performance on a 7×5 open grid', () => {
  it('hints quickly after a wrong letter was picked', () => {
    const level = open({
      items: [
        { kind: 'letter', at: { x: 1, y: 2 }, letter: 'О' },
        { kind: 'letter', at: { x: 3, y: 0 }, letter: 'А' },
      ],
      task: { type: 'deliverLetter', letter: 'А' },
    });
    const { value, ms } = timed(() => hint(level, ['right']));
    expect(value.kind).toBe('undo');
    expect(ms).toBeLessThan(200);
  });

  it('proves countApples unsolvable quickly', () => {
    const level = open({
      items: [
        { kind: 'apple', at: { x: 2, y: 0 } },
        { kind: 'apple', at: { x: 4, y: 4 } },
      ],
      task: { type: 'countApples', count: 3 },
    });
    const { value, ms } = timed(() => solve(level));
    expect(value).toBeNull();
    expect(ms).toBeLessThan(200);
  });

  it('proves an enclosed apple unreachable quickly', () => {
    const level = open({
      obstacles: [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 3, y: 1 }],
      items: [{ kind: 'apple', at: { x: 3, y: 0 } }],
      task: { type: 'countApples', count: 1 },
    });
    const { value, ms } = timed(() => solve(level));
    expect(value).toBeNull();
    expect(ms).toBeLessThan(200);
  });

  it('still finds a long shortest solution quickly', () => {
    const level = open({
      items: [
        { kind: 'apple', at: { x: 0, y: 0 } },
        { kind: 'apple', at: { x: 0, y: 4 } },
        { kind: 'apple', at: { x: 6, y: 0 } },
      ],
      task: { type: 'countApples', count: 3 },
    });
    const { value, ms } = timed(() => solve(level));
    expect(value).not.toBeNull();
    expect(ms).toBeLessThan(200);
  });

  it('finds the way through a key in the far corner of a locked level quickly', () => {
    const level = open({
      start: { x: 0, y: 0 },
      castle: { x: 6, y: 0 },
      locked: true,
      items: [{ kind: 'key', at: { x: 0, y: 4 } }],
    });
    const { value, ms } = timed(() => solve(level));
    expect(value).not.toBeNull();
    expect(ms).toBeLessThan(200);
  });

  it('proves an enclosed key unreachable quickly', () => {
    const level = open({
      locked: true,
      obstacles: [{ x: 5, y: 4 }, { x: 6, y: 3 }],
      items: [{ kind: 'key', at: { x: 6, y: 4 } }],
    });
    const { value, ms } = timed(() => solve(level));
    expect(value).toBeNull();
    expect(ms).toBeLessThan(200);
  });
});

describe('solver performance with a deck, berries and an arch (§4.8)', () => {
  it('solves a 🔁 deck with berries in order on an open 7×5 grid quickly', () => {
    const level = open({
      start: { x: 0, y: 4 },
      castle: { x: 6, y: 0 },
      deck: ['right', 'up', 'repeat', 'right', 'up', 'down'],
      items: [
        { kind: 'berry', at: { x: 1, y: 4 }, dots: 1 },
        { kind: 'berry', at: { x: 3, y: 2 }, dots: 2 },
        { kind: 'berry', at: { x: 5, y: 1 }, dots: 3 },
        { kind: 'arch', at: { x: 2, y: 3 } },
      ],
      task: { type: 'collectInOrder', count: 3 },
    });
    const { value, ms } = timed(() => solve(level));
    expect(value).not.toBeNull();
    expect(ms).toBeLessThan(200);
  });

  it('proves a too-small 🔁 deck useless quickly', () => {
    const level = open({ start: { x: 0, y: 4 }, castle: { x: 6, y: 0 }, deck: ['right', 'up', 'down', 'left', 'repeat'] });
    const { value, ms } = timed(() => solve(level));
    expect(value).toBeNull();
    expect(ms).toBeLessThan(200);
  });

  it('hints on a 🔁 deck quickly', () => {
    const level = open({ start: { x: 0, y: 4 }, castle: { x: 6, y: 0 }, deck: ['right', 'up', 'right', 'up', 'up', 'repeat'] });
    const { value, ms } = timed(() => hint(level, ['up'], [{ kind: 'dir', dir: 'up' }]));
    expect(value.kind).not.toBeUndefined();
    expect(ms).toBeLessThan(200);
  });
});
