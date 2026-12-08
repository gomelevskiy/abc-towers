import type { Level } from './types';

export function makeLevel(over: Partial<Level> = {}): Level {
  return {
    id: 'test',
    district: 1,
    cols: 4,
    rows: 3,
    start: { x: 0, y: 1 },
    castle: { x: 3, y: 1 },
    obstacles: [],
    items: [],
    task: { type: 'reach' },
    ...over,
  };
}
