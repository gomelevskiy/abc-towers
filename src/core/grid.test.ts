import { describe, it, expect } from 'vitest';
import { move, inBounds, isObstacle, itemAt, dirBetween, key } from './grid';
import { makeLevel } from './fixtures';

const level = makeLevel({
  obstacles: [{ x: 1, y: 0 }],
  items: [{ kind: 'letter', at: { x: 2, y: 1 }, letter: 'А' }],
});

describe('grid', () => {
  it('moves one cell in each direction', () => {
    expect(move({ x: 1, y: 1 }, 'up')).toEqual({ x: 1, y: 0 });
    expect(move({ x: 1, y: 1 }, 'down')).toEqual({ x: 1, y: 2 });
    expect(move({ x: 1, y: 1 }, 'left')).toEqual({ x: 0, y: 1 });
    expect(move({ x: 1, y: 1 }, 'right')).toEqual({ x: 2, y: 1 });
  });

  it('checks bounds', () => {
    expect(inBounds(level, { x: 0, y: 0 })).toBe(true);
    expect(inBounds(level, { x: 3, y: 2 })).toBe(true);
    expect(inBounds(level, { x: 4, y: 0 })).toBe(false);
    expect(inBounds(level, { x: 0, y: -1 })).toBe(false);
  });

  it('finds obstacles and items', () => {
    expect(isObstacle(level, { x: 1, y: 0 })).toBe(true);
    expect(isObstacle(level, { x: 1, y: 1 })).toBe(false);
    expect(itemAt(level, { x: 2, y: 1 })).toEqual(level.items[0]);
    expect(itemAt(level, { x: 0, y: 0 })).toBeUndefined();
  });

  it('finds direction between adjacent cells', () => {
    expect(dirBetween({ x: 1, y: 1 }, { x: 1, y: 0 })).toBe('up');
    expect(dirBetween({ x: 1, y: 1 }, { x: 0, y: 1 })).toBe('left');
    expect(dirBetween({ x: 1, y: 1 }, { x: 3, y: 1 })).toBeNull();
  });

  it('builds a stable key', () => {
    expect(key({ x: 2, y: 3 })).toBe('2,3');
  });
});
