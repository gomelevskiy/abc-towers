import type { Cell, Dir, Level } from './types';
import { dirBetween, inBounds, isObstacle, move, sameCell } from './grid';

export function pathCells(level: Level, dirs: readonly Dir[]): Cell[] {
  const cells: Cell[] = [level.start];
  for (const d of dirs) cells.push(move(cells[cells.length - 1], d));
  return cells;
}

export function isComplete(level: Level, dirs: readonly Dir[]): boolean {
  const cells = pathCells(level, dirs);
  return sameCell(cells[cells.length - 1], level.castle);
}

export function canStep(level: Level, dirs: readonly Dir[], d: Dir): boolean {
  const cells = pathCells(level, dirs);
  const last = cells[cells.length - 1];
  if (sameCell(last, level.castle)) return false;
  const next = move(last, d);
  return inBounds(level, next) && !isObstacle(level, next) && !cells.some((c) => sameCell(c, next));
}

/** Стороны клетки i, к которым примыкает дорожка: сначала к предыдущей, потом к следующей. */
export function connections(cells: readonly Cell[], i: number): Dir[] {
  const sides: Dir[] = [];
  if (i > 0) {
    const d = dirBetween(cells[i], cells[i - 1]);
    if (d) sides.push(d);
  }
  if (i < cells.length - 1) {
    const d = dirBetween(cells[i], cells[i + 1]);
    if (d) sides.push(d);
  }
  return sides;
}
