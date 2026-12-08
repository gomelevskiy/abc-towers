import { describe, it, expect } from 'vitest';
import { pathCells, canStep, isComplete, connections } from './path';
import { makeLevel } from './fixtures';

const level = makeLevel({ obstacles: [{ x: 1, y: 0 }] });

describe('path', () => {
  it('lists cells from start following dirs', () => {
    expect(pathCells(level, ['right', 'down'])).toEqual([
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
    ]);
  });

  it('refuses steps off the board', () => {
    expect(canStep(level, [], 'left')).toBe(false);
  });

  it('refuses steps onto obstacles', () => {
    expect(canStep(level, ['right'], 'up')).toBe(false);
  });

  it('refuses steps onto its own path', () => {
    expect(canStep(level, ['right', 'down', 'left'], 'up')).toBe(false);
  });

  it('allows steps onto free cells', () => {
    expect(canStep(level, ['right'], 'right')).toBe(true);
  });

  it('allows the final step onto the castle', () => {
    expect(canStep(level, ['right', 'right'], 'right')).toBe(true);
  });

  it('refuses a step back onto a mid-path cell', () => {
    expect(canStep(level, ['right', 'right'], 'left')).toBe(false);
  });

  it('is complete on the castle and refuses further steps', () => {
    const dirs = ['right', 'right', 'right'] as const;
    expect(isComplete(level, dirs)).toBe(true);
    expect(isComplete(level, ['right'])).toBe(false);
    expect(canStep(level, dirs, 'down')).toBe(false);
  });

  it('reports connected sides of each cell', () => {
    const cells = pathCells(level, ['right', 'down']);
    expect(connections(cells, 0)).toEqual(['right']);
    expect(connections(cells, 1)).toEqual(['left', 'down']);
    expect(connections(cells, 2)).toEqual(['up']);
  });
});
