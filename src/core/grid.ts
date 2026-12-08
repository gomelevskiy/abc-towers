import type { Cell, Dir, Item, Level } from './types';

export const ALL_DIRS: readonly Dir[] = ['up', 'right', 'down', 'left'];

const DELTA: Record<Dir, Cell> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function move(c: Cell, d: Dir): Cell {
  return { x: c.x + DELTA[d].x, y: c.y + DELTA[d].y };
}

export function sameCell(a: Cell, b: Cell): boolean {
  return a.x === b.x && a.y === b.y;
}

export function key(c: Cell): string {
  return `${c.x},${c.y}`;
}

export function inBounds(level: Level, c: Cell): boolean {
  return c.x >= 0 && c.y >= 0 && c.x < level.cols && c.y < level.rows;
}

export function isObstacle(level: Level, c: Cell): boolean {
  return level.obstacles.some((o) => sameCell(o, c));
}

export function itemAt(level: Level, c: Cell): Item | undefined {
  return level.items.find((i) => sameCell(i.at, c));
}

export function dirBetween(from: Cell, to: Cell): Dir | null {
  return ALL_DIRS.find((d) => sameCell(move(from, d), to)) ?? null;
}

export function manhattan(a: Cell, b: Cell): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}
