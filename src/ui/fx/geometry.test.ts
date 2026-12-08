import { describe, it, expect } from 'vitest';
import { boxCenter, cellCenter } from './geometry';

describe('geometry', () => {
  it('finds the middle of a box on screen', () => {
    expect(boxCenter({ left: 10, top: 20, width: 100, height: 40 })).toEqual({ x: 60, y: 40 });
  });

  it('finds the middle of a board cell on screen', () => {
    const board = { left: 100, top: 50, width: 400, height: 300 };
    expect(cellCenter(board, 4, 3, { x: 0, y: 0 })).toEqual({ x: 150, y: 100 });
    expect(cellCenter(board, 4, 3, { x: 3, y: 2 })).toEqual({ x: 450, y: 300 });
  });
});
